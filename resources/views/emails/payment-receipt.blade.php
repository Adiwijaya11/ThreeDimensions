<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Bukti Pembayaran — ThreeDimensions</title>
</head>
<body style="margin:0;padding:0;background-color:#EEF3FA;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#181C24;-webkit-font-smoothing:antialiased;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#EEF3FA;padding:32px 14px;">
        <tr>
            <td align="center">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background-color:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #D7E2F0;box-shadow:0 16px 40px -16px rgba(24,28,36,0.16);">

                    <!-- Top Colorful Gradient Hero Header -->
                    <tr>
                        <td style="background:linear-gradient(135deg,#131926 0%,#1E3A5F 52%,#3680C1 100%);padding:34px 32px 30px 32px;text-align:center;">
                            <!-- Brand Pill -->
                            <div style="display:inline-block;background-color:rgba(255,255,255,0.14);border:1px solid rgba(255,255,255,0.24);border-radius:999px;padding:6px 16px;margin-bottom:18px;">
                                <span style="color:#FFFFFF;font-size:12px;font-weight:700;letter-spacing:0.8px;text-transform:uppercase;">ThreeDimensions Studio</span>
                            </div>

                            <!-- Emerald Success Badge -->
                            <div style="margin:0 auto 14px auto;">
                                <span style="display:inline-block;background-color:#10B981;color:#FFFFFF;font-size:12px;font-weight:800;letter-spacing:0.6px;padding:6px 16px;border-radius:999px;text-transform:uppercase;">
                                    &#10003;&nbsp; Pembayaran Berhasil
                                </span>
                            </div>

                            <h1 style="margin:0;color:#FFFFFF;font-size:24px;line-height:1.3;font-weight:800;">
                                Terima kasih, {{ $buyerName }}!
                            </h1>
                            <p style="margin:8px 0 0 0;color:#D8E7F8;font-size:14px;line-height:1.6;">
                                Pembayaran Anda telah terverifikasi otomatis. Aset 3D, tekstur PBR, dan dokumen lisensi sekarang siap diunduh.
                            </p>

                            <!-- Highlighted Total Box -->
                            <div style="margin:22px auto 0 auto;background-color:rgba(15,23,42,0.42);border:1px solid rgba(255,255,255,0.18);border-radius:14px;padding:14px 20px;max-width:340px;">
                                <div style="color:#B9D5F3;font-size:11px;font-weight:700;letter-spacing:0.9px;text-transform:uppercase;">
                                    Total Dibayar
                                </div>
                                <div style="color:#FFFFFF;font-size:28px;font-weight:800;margin-top:4px;letter-spacing:-0.4px;">
                                    {{ $formattedAmount }}
                                </div>
                            </div>
                        </td>
                    </tr>

                    <!-- Accent Color Bar -->
                    <tr>
                        <td style="height:5px;background:linear-gradient(90deg,#10B981 0%,#3680C1 50%,#6366F1 100%);font-size:0;line-height:0;">&nbsp;</td>
                    </tr>

                    <!-- Body Content -->
                    <tr>
                        <td style="padding:28px 32px 24px 32px;">
                            <div style="font-size:12px;font-weight:800;color:#3680C1;letter-spacing:0.8px;text-transform:uppercase;margin-bottom:12px;">
                                Rincian Transaksi
                            </div>

                            <!-- Invoice Card -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F6F9FD;border:1px solid #DCE6F3;border-radius:14px;overflow:hidden;">
                                <tr>
                                    <td style="padding:14px 18px;border-bottom:1px solid #E4ECF7;font-size:13px;color:#5B6B82;">
                                        Nomor Invoice
                                    </td>
                                    <td align="right" style="padding:14px 18px;border-bottom:1px solid #E4ECF7;font-size:13px;font-weight:800;color:#181C24;font-family:'Courier New',Courier,monospace;">
                                        {{ $order->order_code }}
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:14px 18px;border-bottom:1px solid #E4ECF7;font-size:13px;color:#5B6B82;">
                                        Aset 3D
                                    </td>
                                    <td align="right" style="padding:14px 18px;border-bottom:1px solid #E4ECF7;font-size:13px;font-weight:700;color:#181C24;">
                                        {{ $order->model_title }}
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:14px 18px;border-bottom:1px solid #E4ECF7;font-size:13px;color:#5B6B82;">
                                        Metode Pembayaran
                                    </td>
                                    <td align="right" style="padding:14px 18px;border-bottom:1px solid #E4ECF7;font-size:13px;font-weight:700;color:#1E3A5F;">
                                        <span style="display:inline-block;background-color:#E7F1FC;color:#23629E;padding:3px 10px;border-radius:6px;font-size:11px;font-weight:800;">
                                            {{ $paymentMethodLabel }}
                                        </span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:14px 18px;border-bottom:1px solid #E4ECF7;font-size:13px;color:#5B6B82;">
                                        Waktu Lunas
                                    </td>
                                    <td align="right" style="padding:14px 18px;border-bottom:1px solid #E4ECF7;font-size:13px;font-weight:600;color:#181C24;">
                                        {{ $paidAtLabel }}
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding:14px 18px;font-size:13px;color:#5B6B82;">
                                        Status
                                    </td>
                                    <td align="right" style="padding:14px 18px;font-size:13px;font-weight:700;">
                                        <span style="display:inline-block;background-color:#DCFCE7;color:#15803D;padding:4px 11px;border-radius:999px;font-size:11px;font-weight:800;">
                                            &#9679; Lunas &middot; Terverifikasi
                                        </span>
                                    </td>
                                </tr>
                            </table>

                            <!-- What's Included Highlight -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:18px;background-color:#F0F7FF;border-left:4px solid #3680C1;border-radius:10px;">
                                <tr>
                                    <td style="padding:14px 16px;">
                                        <div style="font-size:12px;font-weight:800;color:#1E3A5F;margin-bottom:4px;">
                                            Akses Unduhan Anda Sudah Aktif
                                        </div>
                                        <div style="font-size:12px;line-height:1.6;color:#475569;">
                                            Klik tombol di bawah untuk mengunduh file model 3D satuan, folder tekstur PBR (`.zip`), maupun dokumen lisensi resmi langsung dari akun Anda.
                                        </div>
                                    </td>
                                </tr>
                            </table>

                            <!-- Primary CTA Button -->
                            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-top:24px;">
                                <tr>
                                    <td align="center">
                                        <a href="{{ $downloadPageUrl }}" target="_blank" rel="noopener noreferrer" style="display:inline-block;background:linear-gradient(135deg,#2B72B8 0%,#458DCC 100%);color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:800;padding:14px 30px;border-radius:12px;box-shadow:0 8px 20px -6px rgba(54,128,193,0.55);">
                                            Unduh Aset 3D Sekarang &rarr;
                                        </a>
                                    </td>
                                </tr>
                            </table>

                            <p style="margin:20px 0 0 0;font-size:11px;line-height:1.6;color:#7A8BA3;text-align:center;">
                                Jika tombol tidak berfungsi, salin tautan ini ke browser Anda:<br />
                                <a href="{{ $downloadPageUrl }}" style="color:#3680C1;word-break:break-all;text-decoration:underline;">{{ $downloadPageUrl }}</a>
                            </p>
                        </td>
                    </tr>

                    <!-- Footer -->
                    <tr>
                        <td style="background-color:#F8FAFD;border-top:1px solid #E4ECF7;padding:20px 32px;text-align:center;">
                            <p style="margin:0;font-size:12px;font-weight:700;color:#181C24;">
                                ThreeDimensions &middot; Katalog Aset 3D Multi-Format
                            </p>
                            <p style="margin:6px 0 0 0;font-size:11px;color:#64748B;line-height:1.5;">
                                Email ini dikirim otomatis ke {{ $buyerEmail ?: 'akun Anda' }} sebagai bukti pembayaran resmi.<br />
                                <a href="{{ $homeUrl }}" style="color:#3680C1;text-decoration:none;font-weight:600;">Kunjungi Website ThreeDimensions</a>
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>
