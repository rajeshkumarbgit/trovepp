<?php
/**
 * Enquiry form handler for the Trove P&P website.
 *
 *   GET  enquiry.php?action=token  -> { token }  signed form token (fetched when the form loads)
 *   POST enquiry.php               -> { ok: true } | { ok: false, error, fields? }
 *
 * Validates the enquiry (see enquiry-validate.php) and emails a branded HTML
 * message (plus plain-text alternative) to TO_EMAIL using PHP mail().
 * Every accepted enquiry is also saved to STORE_DIR (see storeEnquiry), so a
 * mail-server failure never loses one, and an identical repeat submission
 * within a day is not emailed twice.
 * The form can only ever email TO_EMAIL; it never sends anything to the
 * address a visitor types in, so it cannot be used to send phishing mail to others.
 *
 * Requires PHP 7.4+ and a host with mail() configured (standard on cPanel).
 */
declare(strict_types=1);

define('TROVE_ENQUIRY', true);

// ---- Configuration ---------------------------------------------------------
const TO_EMAIL      = 'reachus@trovepp.in';
const BCC_EMAIL     = 'troveppadmin@gmail.com'; // hidden copy of every enquiry
const FROM_EMAIL    = 'reachus@trovepp.in';     // must be a trovepp.in mailbox so SPF/DKIM pass
const FROM_NAME     = 'Trove P&P Website';
const PHONE_DISPLAY = '+91 93635 64610';        // shown in the visitor's copy
const ADDRESS       = 'Trichy Road (Above Exide Showroom), Coimbatore, Tamil Nadu';
const SITE_URL      = 'https://trovepp.in'; // used for the logo inside the email
const ALLOWED_HOSTS = ['trovepp.in', 'www.trovepp.in', 'localhost', '127.0.0.1'];

// TOKEN_SECRET lives in enquiry-secret.php (not in git). To create it, copy that file's
// layout and set a random value, e.g. from: php -r "echo bin2hex(random_bytes(32));"
require __DIR__ . '/enquiry-secret.php';
const TOKEN_MIN_AGE = 3;      // seconds: faster than a person can fill the form
const TOKEN_MAX_AGE = 7200;   // seconds: form left open longer must be reloaded

const LIMIT_PER_IP     = 5;   // enquiries per IP per hour
const LIMIT_PER_EMAIL  = 3;   // enquiries per sender email per day
const LIMIT_GLOBAL_DAY = 50;  // enquiries site-wide per day (flood protection)
const DUPLICATE_WINDOW = 86400; // seconds: the same email + message is only delivered once a day

// Backup copy of every accepted enquiry. Blocked from the web by the .htaccess this
// script writes into it (and by the site .htaccess); files also refuse to run as pages.
const STORE_DIR = __DIR__ . '/enquiry-data';
// -----------------------------------------------------------------------------

// Never print warnings or stack traces to visitors (they reveal server paths); log them instead
ini_set('display_errors', '0');
ini_set('log_errors', '1');
error_reporting(E_ALL);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex');
header('Cache-Control: no-store');

function respond(int $status, array $body): void
{
    http_response_code($status);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

// Any unexpected failure: log the detail, show the visitor a generic message
set_exception_handler(function (Throwable $e) {
    error_log('[trove-enquiry] ' . get_class($e) . ': ' . $e->getMessage() . ' @ ' . basename($e->getFile()) . ':' . $e->getLine());
    respond(500, ['ok' => false, 'error' => 'Sorry, your enquiry could not be sent right now.']);
});

if (!extension_loaded('mbstring')) {
    throw new RuntimeException('PHP mbstring extension is required');
}

require __DIR__ . '/enquiry-validate.php';
require __DIR__ . '/enquiry-template.php';

function makeToken(): string
{
    $payload = time() . '.' . bin2hex(random_bytes(8));
    return $payload . '.' . hash_hmac('sha256', $payload, TOKEN_SECRET);
}

/** Returns an error message, or null when the token is valid. */
function tokenError(string $token): ?string
{
    $parts = explode('.', $token);
    if (count($parts) !== 3 || !hash_equals(hash_hmac('sha256', $parts[0] . '.' . $parts[1], TOKEN_SECRET), $parts[2])) {
        return 'Your form session is invalid. Please reload the page and try again.';
    }
    $age = time() - (int) $parts[0];
    if ($age < TOKEN_MIN_AGE) {
        return 'That was quick! Please take a moment to review your enquiry, then send it again.';
    }
    if ($age > TOKEN_MAX_AGE) {
        return 'This form has expired. Please reload the page and try again.';
    }
    return null;
}

/**
 * Sliding-window counter stored in the temp dir. Returns true when over the limit.
 * The file stays locked from read to write so parallel requests cannot both slip under the limit.
 */
function overLimit(string $key, int $limit, int $window): bool
{
    $file = sys_get_temp_dir() . '/trove_enquiry_' . hash('sha256', $key) . '.json';
    $fh = @fopen($file, 'c+');
    if ($fh === false || !flock($fh, LOCK_EX)) {
        throw new RuntimeException('Rate-limit store unavailable');
    }
    try {
        $now  = time();
        $hits = json_decode((string) stream_get_contents($fh), true);
        $hits = array_values(array_filter(is_array($hits) ? $hits : [], function ($t) use ($now, $window) {
            return is_int($t) && $t > $now - $window;
        }));
        if (count($hits) >= $limit) {
            return true;
        }
        $hits[] = $now;
        ftruncate($fh, 0);
        rewind($fh);
        fwrite($fh, (string) json_encode($hits));
        fflush($fh);
        return false;
    } finally {
        flock($fh, LOCK_UN);
        fclose($fh);
    }
}

/** Duplicate guard: true when this exact enquiry was already accepted inside the window. */
function alreadyReceived(string $key): bool
{
    $file = sys_get_temp_dir() . '/trove_enquiry_dup_' . hash('sha256', $key);
    clearstatcache(true, $file);
    return is_file($file) && filemtime($file) > time() - DUPLICATE_WINDOW;
}

function markReceived(string $key): void
{
    @touch(sys_get_temp_dir() . '/trove_enquiry_dup_' . hash('sha256', $key));
}

/**
 * Append the enquiry to STORE_DIR/enquiries-YYYY-MM.php (one JSON object per line).
 * The first line of each file stops PHP serving it, and JSON_HEX_TAG keeps visitor
 * text from ever containing "<?php". Returns false if the store is not writable.
 */
function storeEnquiry(array $record): bool
{
    if (!is_dir(STORE_DIR) && !@mkdir(STORE_DIR, 0750, true) && !is_dir(STORE_DIR)) {
        error_log('[trove-enquiry] cannot create ' . STORE_DIR);
        return false;
    }
    $guards = [
        '.htaccess'  => "Require all denied\n",
        'index.html' => '',
    ];
    foreach ($guards as $name => $body) {
        if (!is_file(STORE_DIR . '/' . $name)) {
            @file_put_contents(STORE_DIR . '/' . $name, $body);
        }
    }
    $file = STORE_DIR . '/enquiries-' . date('Y-m') . '.php';
    $line = json_encode($record, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP);
    if ($line === false) {
        return false;
    }
    $prefix = is_file($file) ? '' : "<?php http_response_code(404); exit; ?>\n";
    $ok = @file_put_contents($file, $prefix . $line . "\n", FILE_APPEND | LOCK_EX) !== false;
    if (!$ok) {
        error_log('[trove-enquiry] cannot write ' . $file);
    }
    return $ok;
}

function encodeHeader(string $text): string
{
    return '=?UTF-8?B?' . base64_encode($text) . '?=';
}

/**
 * Send one HTML + plain-text email from FROM_EMAIL. Every value that reaches a
 * header is validated first (no line breaks possible); this refuses anyway if
 * one slips through, so a header can never be injected.
 *
 * @param string[] $extraHeaders
 */
function sendMail(string $to, string $subject, string $html, string $text, array $extraHeaders): bool
{
    foreach (array_merge([$to, $subject], $extraHeaders) as $part) {
        if (preg_match('/[\r\n\x00]/', $part)) {
            error_log('[trove-enquiry] refused a mail header containing a line break');
            return false;
        }
    }
    if (!filter_var($to, FILTER_VALIDATE_EMAIL)) {
        return false;
    }

    $boundary = 'trove_' . bin2hex(random_bytes(12));
    $eol      = "\r\n";
    $headers  = implode($eol, array_merge([
        'MIME-Version: 1.0',
        'Content-Type: multipart/alternative; boundary="' . $boundary . '"',
        'From: ' . encodeHeader(FROM_NAME) . ' <' . FROM_EMAIL . '>',
    ], $extraHeaders));

    $body = '--' . $boundary . $eol
        . 'Content-Type: text/plain; charset=UTF-8' . $eol
        . 'Content-Transfer-Encoding: base64' . $eol . $eol
        . chunk_split(base64_encode($text)) . $eol
        . '--' . $boundary . $eol
        . 'Content-Type: text/html; charset=UTF-8' . $eol
        . 'Content-Transfer-Encoding: base64' . $eol . $eol
        . chunk_split(base64_encode($html)) . $eol
        . '--' . $boundary . '--';

    // The -f envelope sender improves deliverability; some hosts reject it, so retry without.
    return @mail($to, encodeHeader($subject), $body, $headers, '-f' . FROM_EMAIL)
        || @mail($to, encodeHeader($subject), $body, $headers);
}

// ---- Request checks ----------------------------------------------------------

// Browsers always send Origin on cross-site POSTs: refuse submissions from other websites
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if ($origin !== '') {
    $originHost = (string) parse_url($origin, PHP_URL_HOST);
    $ownHost    = (string) parse_url('//' . ($_SERVER['HTTP_HOST'] ?? ''), PHP_URL_HOST);
    if (!in_array($originHost, ALLOWED_HOSTS, true) && $originHost !== $ownHost) {
        respond(403, ['ok' => false, 'error' => 'Submissions are only accepted from the Trove P&P website.']);
    }
}

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if ($method === 'GET' && ($_GET['action'] ?? '') === 'token') {
    respond(200, ['ok' => true, 'token' => makeToken()]);
}
if ($method !== 'POST') {
    header('Allow: GET, POST');
    respond(405, ['ok' => false, 'error' => 'Method not allowed.']);
}
// Backstop for hosts that ignore LimitRequestBody in .htaccess
if ((int) ($_SERVER['CONTENT_LENGTH'] ?? 0) > 65536) {
    respond(413, ['ok' => false, 'error' => 'Your enquiry is too large.']);
}

// Honeypot filled in: pretend success so bots learn nothing
$honeypot = $_POST['website'] ?? '';
if (!is_string($honeypot) || trim($honeypot) !== '') {
    respond(200, ['ok' => true]);
}

$token = $_POST['token'] ?? '';
$tokenError = tokenError(is_string($token) ? $token : '');
if ($tokenError !== null) {
    respond(400, ['ok' => false, 'error' => $tokenError]);
}

// ---- Validation ----------------------------------------------------------------

try {
    [$data, $errors, $flags] = validateEnquiry();
} catch (RuntimeException $e) {
    // Regex engine gave up on hostile input: fail closed
    respond(422, ['ok' => false, 'error' => 'Your message could not be processed. Please simplify it and try again.']);
}
if ($errors) {
    respond(422, ['ok' => false, 'error' => 'Please correct the highlighted fields.', 'fields' => $errors]);
}

$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
if (overLimit('ip:' . $ip, LIMIT_PER_IP, 3600)
    || overLimit('email:' . $data['email'], LIMIT_PER_EMAIL, 86400)
    || overLimit('global', LIMIT_GLOBAL_DAY, 86400)) {
    respond(429, ['ok' => false, 'error' => 'We have received several enquiries from you already. Please try again later.']);
}

// Same person, same message (double click, resubmit after a slow network):
// it already reached us, so confirm without emailing it a second time
$duplicateKey = $data['email'] . "\n" . $data['message'];
if (alreadyReceived($duplicateKey)) {
    respond(200, ['ok' => true]);
}

// ---- Send --------------------------------------------------------------------

date_default_timezone_set('Asia/Kolkata');
$data['submitted'] = date('d M Y, h:i A') . ' IST';

[$html, $text] = renderEnquiryEmail($data, $flags, SITE_URL);

$subject = ($flags ? '[Review] ' : '') . 'New enquiry: ' . $data['name'] . ' (' . $data['company'] . ')';

// 1. To the team (reachus@ + hidden copy to the admin Gmail). Reply-To is the visitor.
$sent = sendMail(
    TO_EMAIL,
    $subject,
    $html,
    $text,
    [
        'Bcc: ' . BCC_EMAIL,
        'Reply-To: ' . encodeHeader($data['name']) . ' <' . $data['email'] . '>',
        'X-Trove-Enquiry: ' . ($flags ? 'review' : 'clean'),
    ]
);

// 2. A copy to the visitor confirming what they sent. Only for clean enquiries,
// so the form can't be used to deliver suspicious text to someone else's inbox.
$copySent = false;
if ($sent && !$flags) {
    [$copyHtml, $copyText] = renderConfirmationEmail($data, SITE_URL, TO_EMAIL, PHONE_DISPLAY, ADDRESS);
    $copySent = sendMail(
        $data['email'],
        'We received your enquiry - Trove P&P',
        $copyHtml,
        $copyText,
        ['Reply-To: ' . encodeHeader('Trove P&P') . ' <' . TO_EMAIL . '>']
    );
}

if (!$sent) {
    error_log('[trove-enquiry] mail() failed; enquiry kept in ' . STORE_DIR);
}

$stored = storeEnquiry([
    'received' => date('c'),
    'mailed'   => $sent,
    'copied'   => $copySent,
    'flags'    => $flags,
    'ip'       => $ip,
    'name'     => $data['name'],
    'company'  => $data['company'],
    'email'    => $data['email'],
    'phone'    => $data['phone'],
    'interest' => $data['interest'],
    'message'  => $data['message'],
]);

// Only fail when the enquiry would otherwise be lost: not emailed AND not saved.
// The form keeps everything the visitor typed, so they can simply try again.
if (!$sent && !$stored) {
    respond(500, ['ok' => false, 'error' => 'Sorry, your enquiry could not be sent right now. Please try again, or email us directly.']);
}

markReceived($duplicateKey);
respond(200, ['ok' => true, 'copied' => $copySent]);
