<?php
/**
 * Branded email template for website enquiries. Included by enquiry.php.
 * Email clients need table layouts and inline styles, hence the markup below.
 */
declare(strict_types=1);

if (!defined('TROVE_ENQUIRY')) {
    http_response_code(404);
    exit;
}

/**
 * @param array<string,string> $d     Validated enquiry fields plus 'submitted'.
 * @param string[]             $flags Reasons this enquiry needs a closer look (may be empty).
 * @return array{0:string,1:string} [html, plainText]
 */
function renderEnquiryEmail(array $d, array $flags, string $siteUrl): array
{
    // Links in visitor-supplied text are never clickable in our inbox
    $d['message'] = defangLinks($d['message']);

    $e = function (string $v): string {
        return htmlspecialchars($v, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    };

    $green = '#265A40';
    $sand  = '#D9B37E';
    $gold  = '#B8925A';
    $mint  = '#E8EFEA';

    $rows = [
        'Name'           => $e($d['name']),
        'Organisation'   => $e($d['company']),
        'Email'          => '<a href="mailto:' . $e($d['email']) . '" style="color:' . $green . ';">' . $e($d['email']) . '</a>',
        'Phone'          => $d['phone'] === ''
            ? '<span style="color:#94a3b8;">Not provided</span>'
            : ($flags
                ? $e($d['phone']) // no tap-to-call on flagged enquiries
                : '<a href="tel:' . $e($d['phone_tel']) . '" style="color:' . $green . ';">' . $e($d['phone']) . '</a>'),
        'Interested in'  => $e($d['interest']),
        'Submitted'      => $e($d['submitted']),
    ];

    $rowHtml = '';
    $i = 0;
    foreach ($rows as $label => $value) {
        $bg = $i++ % 2 === 0 ? $mint : '#ffffff';
        $rowHtml .= '<tr>'
            . '<td style="padding:12px 16px;background:' . $bg . ';font-weight:bold;color:' . $green . ';width:150px;vertical-align:top;">' . $label . '</td>'
            . '<td style="padding:12px 16px;background:' . $bg . ';color:#334155;vertical-align:top;">' . $value . '</td>'
            . '</tr>';
    }

    $warning = '';
    if ($flags) {
        $items = '';
        foreach ($flags as $flag) {
            $items .= '<li style="margin:0 0 4px;">' . $e($flag) . '</li>';
        }
        $warning = '<tr><td style="padding:24px 32px 0;">'
            . '<div style="padding:16px 20px;background:#FEF3C7;border:1px solid #F59E0B;border-radius:8px;color:#78350F;font-size:14px;line-height:1.5;">'
            . '<p style="margin:0 0 8px;font-weight:bold;">&#9888; Review before responding</p>'
            . '<ul style="margin:0 0 8px;padding-left:18px;">' . $items . '</ul>'
            . '<p style="margin:0;">Do not click links, open attachments, share passwords/OTPs or make payments based on this enquiry. '
            . 'Confirm the sender independently before calling back.</p>'
            . '</div></td></tr>';
    }

    $message = nl2br($e($d['message']));
    $logo    = $e(rtrim($siteUrl, '/') . '/logo.png');

    // Reply / call buttons (no tap-to-call on flagged enquiries)
    $button = function (string $href, string $label, string $bg, string $fg) use ($e): string {
        return '<a href="' . $e($href) . '" style="display:inline-block;margin:0 8px 8px 0;padding:12px 20px;background:' . $bg
            . ';color:' . $fg . ';font-size:14px;font-weight:bold;text-decoration:none;border-radius:6px;">' . $label . '</a>';
    };
    $actions = $button('mailto:' . $d['email'] . '?subject=' . rawurlencode('Re: Your enquiry to Trove P&P'), 'Reply to ' . $e($d['name']), $green, '#ffffff');
    if ($d['phone'] !== '' && !$flags) {
        $actions .= $button('tel:' . $d['phone_tel'], 'Call ' . $e($d['phone']), $sand, '#1A1F1C');
    }
    $year    = date('Y');

    $html = <<<HTML
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>New website enquiry</title></head>
<body style="margin:0;padding:0;background:#f4f4f0;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f0;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border-radius:12px;overflow:hidden;">
        <tr><td style="padding:24px 32px;background:#ffffff;">
          <img src="{$logo}" alt="Trove P&amp;P" width="180" style="display:block;border:0;height:auto;">
        </td></tr>
        <tr><td style="padding:24px 32px;background:{$green};border-bottom:5px solid {$sand};">
          <p style="margin:0 0 4px;font-size:12px;letter-spacing:1px;text-transform:uppercase;font-weight:bold;color:{$sand};">Trove P&amp;P &middot; Website enquiry</p>
          <h1 style="margin:0;font-size:24px;color:#ffffff;">New enquiry from {$rows['Name']}</h1>
        </td></tr>
        {$warning}
        <tr><td style="padding:28px 32px 8px;">
          <p style="margin:0 0 12px;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;color:{$green};">Contact details</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;border-radius:8px;overflow:hidden;">
            {$rowHtml}
          </table>
        </td></tr>
        <tr><td style="padding:20px 32px 8px;">
          <p style="margin:0 0 12px;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;color:{$green};">Message</p>
          <div style="padding:16px 20px;background:#FAF3E7;border-left:5px solid {$sand};font-size:14px;line-height:1.6;color:#334155;">{$message}</div>
        </td></tr>
        <tr><td style="padding:24px 32px 8px;">
          {$actions}
        </td></tr>
        <tr><td style="padding:8px 32px 28px;">
          <p style="margin:0;font-size:13px;color:#64748b;">Reply to this email to respond to {$rows['Name']} directly. A copy of this enquiry was also sent to the admin mailbox.</p>
        </td></tr>
        <tr><td style="padding:16px 32px;background:{$green};text-align:center;font-size:12px;color:{$sand};">
          <strong>Beyond Limits. Building Future.</strong><br>
          <span style="color:#ffffff;opacity:.75;">&copy; {$year} Trove P&amp;P &middot; Coimbatore</span>
        </td></tr>
        <tr><td style="height:6px;background:{$gold};font-size:0;line-height:0;">&nbsp;</td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
HTML;

    $textWarning = $flags
        ? "!! REVIEW BEFORE RESPONDING !!\n- " . implode("\n- ", $flags)
            . "\nDo not click links, share passwords/OTPs or make payments. Verify the sender before calling back.\n\n"
        : '';

    $text = "New website enquiry: Trove P&P\n"
        . str_repeat('=', 34) . "\n\n"
        . $textWarning
        . "Name:          {$d['name']}\n"
        . "Organisation:  {$d['company']}\n"
        . "Email:         {$d['email']}\n"
        . 'Phone:         ' . ($d['phone'] !== '' ? $d['phone'] : 'Not provided') . "\n"
        . "Interested in: {$d['interest']}\n"
        . "Submitted:     {$d['submitted']}\n\n"
        . "Message:\n{$d['message']}\n\n"
        . "Reply to this email to respond directly.\n";

    return [$html, $text];
}


/**
 * Copy sent to the visitor: confirms we received the enquiry and repeats what
 * they entered. Every value is escaped; links in the message are defanged.
 *
 * @param array<string,string> $d Validated enquiry fields plus 'submitted'.
 * @return array{0:string,1:string} [html, plainText]
 */
function renderConfirmationEmail(array $d, string $siteUrl, string $teamEmail, string $phone, string $address): array
{
    $d['message'] = defangLinks($d['message']);

    $e = function (string $v): string {
        return htmlspecialchars($v, ENT_QUOTES | ENT_HTML5, 'UTF-8');
    };

    $green = '#265A40';
    $sand  = '#D9B37E';
    $gold  = '#B8925A';
    $mint  = '#E8EFEA';
    $cream = '#FAF3E7';

    $first = $e(explode(' ', $d['name'])[0]);
    $rows  = [
        'Name'          => $e($d['name']),
        'Organisation'  => $e($d['company']),
        'Email'         => $e($d['email']),
        'Phone'         => $d['phone'] === '' ? '<span style="color:#94a3b8;">Not provided</span>' : $e($d['phone']),
        'Interested in' => $e($d['interest']),
        'Submitted'     => $e($d['submitted']),
    ];
    $rowHtml = '';
    $i = 0;
    foreach ($rows as $label => $value) {
        $bg = $i++ % 2 === 0 ? $mint : '#ffffff';
        $rowHtml .= '<tr>'
            . '<td style="padding:12px 16px;background:' . $bg . ';font-weight:bold;color:' . $green . ';width:140px;vertical-align:top;">' . $label . '</td>'
            . '<td style="padding:12px 16px;background:' . $bg . ';color:#334155;vertical-align:top;">' . $value . '</td>'
            . '</tr>';
    }

    $message = nl2br($e($d['message']));
    $logo    = $e(rtrim($siteUrl, '/') . '/logo.png');
    $site    = $e(rtrim($siteUrl, '/') . '/');
    $siteTxt = $e(preg_replace('~^https?://~', '', rtrim($siteUrl, '/')));
    $mail    = $e($teamEmail);
    $tel     = $e(preg_replace('/[^\d+]/', '', $phone));
    $phoneE  = $e($phone);
    $addr    = $e($address);
    $year    = date('Y');

    $html = <<<HTML
<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>We received your enquiry</title></head>
<body style="margin:0;padding:0;background:#f4f4f0;font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;">Thank you for contacting Trove P&amp;P. Here is a copy of your enquiry.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f0;padding:24px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;">
        <tr><td style="padding:24px 32px;background:#ffffff;">
          <a href="{$site}"><img src="{$logo}" alt="Trove P&amp;P" width="180" style="display:block;border:0;height:auto;"></a>
        </td></tr>
        <tr><td style="padding:28px 32px;background:{$green};border-bottom:5px solid {$sand};">
          <p style="margin:0 0 6px;font-size:12px;letter-spacing:1px;text-transform:uppercase;font-weight:bold;color:{$sand};">Enquiry received</p>
          <h1 style="margin:0;font-size:26px;line-height:1.3;color:#ffffff;">Thank you, {$first}.</h1>
        </td></tr>
        <tr><td style="padding:28px 32px 4px;font-size:15px;line-height:1.6;color:#334155;">
          <p style="margin:0 0 12px;">We have received your enquiry and a member of our team will get back to you shortly from an <strong>@trovepp.in</strong> email address.</p>
          <p style="margin:0;">Here is a copy of what you sent us, for your records.</p>
        </td></tr>
        <tr><td style="padding:24px 32px 8px;">
          <p style="margin:0 0 12px;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;color:{$green};">Your details</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;">
            {$rowHtml}
          </table>
        </td></tr>
        <tr><td style="padding:20px 32px 8px;">
          <p style="margin:0 0 12px;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;color:{$green};">Your message</p>
          <div style="padding:16px 20px;background:{$cream};border-left:5px solid {$sand};font-size:14px;line-height:1.6;color:#334155;">{$message}</div>
        </td></tr>
        <tr><td style="padding:24px 32px 8px;">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:{$mint};font-size:14px;color:#334155;">
            <tr><td style="padding:18px 20px;line-height:1.7;">
              <p style="margin:0 0 6px;font-size:13px;font-weight:bold;text-transform:uppercase;letter-spacing:1px;color:{$green};">Need to add something?</p>
              Reply to this email, call <a href="tel:{$tel}" style="color:{$green};font-weight:bold;">{$phoneE}</a>
              or visit us at {$addr}.
            </td></tr>
          </table>
        </td></tr>
        <tr><td style="padding:16px 32px 28px;font-size:12px;line-height:1.6;color:#64748b;">
          You are receiving this because this email address was entered in the enquiry form on {$siteTxt}.
          If that wasn't you, please ignore this email. We will never ask you for passwords, OTPs or payments by email.
        </td></tr>
        <tr><td style="padding:16px 32px;background:{$green};text-align:center;font-size:12px;color:{$sand};">
          <strong>Beyond Limits. Building Future.</strong><br>
          <span style="color:#ffffff;opacity:.75;">&copy; {$year} Trove P&amp;P &middot; Coimbatore &middot; {$mail}</span>
        </td></tr>
        <tr><td style="height:6px;background:{$gold};font-size:0;line-height:0;">&nbsp;</td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
HTML;

    $text = "Thank you, " . explode(' ', $d['name'])[0] . ".\n\n"
        . "We have received your enquiry and a member of our team will get back to you shortly\n"
        . "from an @trovepp.in email address. Here is a copy of what you sent us.\n\n"
        . "Name:          {$d['name']}\n"
        . "Organisation:  {$d['company']}\n"
        . "Email:         {$d['email']}\n"
        . 'Phone:         ' . ($d['phone'] !== '' ? $d['phone'] : 'Not provided') . "\n"
        . "Interested in: {$d['interest']}\n"
        . "Submitted:     {$d['submitted']}\n\n"
        . "Your message:\n{$d['message']}\n\n"
        . "Need to add something? Reply to this email, call {$phone} or visit us at {$address}.\n\n"
        . "If you didn't send this enquiry, please ignore this email.\n"
        . "We will never ask you for passwords, OTPs or payments by email.\n\n"
        . "Trove P&P - Beyond Limits. Building Future.\n";

    return [$html, $text];
}
