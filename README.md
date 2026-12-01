# belun.app for Android

Free tools for your phone from [belun.app](https://belun.app): small utilities (hashes, encoders,
generators, converters) and checks for the phone itself (screen, touch, vibration, sensors,
battery). Everything works offline, with no account and no ads.

Work in progress: the app is not in Google Play yet.

## Utilities

1. Hash generator: MD5, SHA-1, SHA-256, SHA-512 of text; MD5, SHA-1, SHA-256 of a file, checked
   against the expected checksum
2. Password generator with a strength rating
3. Encode and decode: Base64, URL encoding, hex
4. UUID generator (v4, up to 100 at once)
5. JSON formatter: format, minify, validate with the error position
6. QR code generator
7. Character and word counter, with SMS parts and reading time
8. Unix timestamp converter, local time and UTC
9. Unit converter: length, weight, temperature, volume
10. JWT decoder (the signature is not verified)

Each tool screen links to the same tool on belun.app; the link opens in your browser, because
the app itself has no internet access.

The calculation code comes from [@belun-app/tool-engines](https://github.com/belun-app/tool-engines),
the same engines that run on belun.app.

## License

MIT
