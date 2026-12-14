# Varianten för bygget i WSL (kopierat från mobilfabriken/ios-linux via Kitebell Tower, 2026-12-14). Dustmote Attic har bara en variant.
#   . ios-linux/variant.sh [dustmote]     sätter VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
# APPNAMN = SwiftPM-produkten (körbara filen, modulen, ~/xt/<APPNAMN>, ~/xt/ut/<APPNAMN>.ipa).
# APPID = appens Apple ID i App Store Connect.
VARIANT=${1:-dustmote}
case "$VARIANT" in
  dustmote) APPNAMN=DustmoteAttic; BUNDLE=io.eightbitcat.dustmoteattic; APPID=6846996345; NAMN="Dustmote Attic"; SCHEMA=dustmote ;;
  *) echo "okänd variant «$VARIANT» (dustmote)" >&2; return 1 2>/dev/null || exit 1 ;;
esac
export VARIANT APPNAMN BUNDLE APPID NAMN SCHEMA
