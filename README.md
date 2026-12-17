# SmePos

SmePos is a point-of-sale program for small and medium shops, restaurants and services in the Philippines. It runs on Windows, works with a MySQL database, and keeps selling even when the connection to the database drops (sales wait safely on the PC and are sent later).

This page is where you download SmePos. The program itself is developed in a private project.

## Download

1. Open the [**latest release**](https://github.com/nrldcm/sme-pos/releases/latest).
2. Under **Assets**, download **SmePos.exe**.
3. Put it in a folder you own, for example `C:\SmePos`, and double-click it.

That is all. SmePos is one file and does not need .NET or anything else to be installed.

After that, SmePos finds new versions by itself. An administrator sees a quiet note when an update is ready and decides when to install it. Your data is never touched by an update; a safety backup is made before the database is upgraded.

## System requirements

- Windows 10 (64-bit) or Windows 11
- About 300 MB of free disk space
- A MySQL 8 database (on the same PC or on another PC in your shop)
- Internet only for updates; selling and the license work without it

## "Windows protected your PC" (SmartScreen)

SmePos.exe is not yet code-signed, so Windows may show a blue "Windows protected your PC" window the first time you run it. This is normal for new programs.

1. Click **More info**.
2. Click **Run anyway**.

You only need to do this once per version. To check that your download is the real one, compare it with `SHA256SUMS.txt` on the same release page: in PowerShell run `Get-FileHash SmePos.exe` and compare the long number.

## License

SmePos needs a license for each store. On first start the program shows your Installation ID: click **Copy both** and send it to your SmePos seller to get your license file.

## Help

Open an issue on this project's **Issues** page. Please do not post passwords, license files or customer data there.

## About

Developed by: Norell Mantilla, NRLDCM™

© 2026 Norell Mantilla (NRLDCM™). All rights reserved.
