#!/usr/bin/env python3
"""Attach the release signing config to a generated Capacitor Android project."""

from pathlib import Path


project = Path(__file__).resolve().parents[1] / "android" / "app"
gradle_file = project / "build.gradle"
signing_file = project / "mon-radar-signing.gradle"
if not gradle_file.exists():
    raise SystemExit("Projet Android Capacitor introuvable.")

signing_file.write_text("""android {
    signingConfigs {
        release {
            storeFile file(System.getenv('ANDROID_KEYSTORE_PATH'))
            storePassword System.getenv('ANDROID_KEYSTORE_PASSWORD')
            keyAlias System.getenv('ANDROID_KEY_ALIAS')
            keyPassword System.getenv('ANDROID_KEY_PASSWORD')
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
""", encoding="utf-8")

contents = gradle_file.read_text(encoding="utf-8")
directive = "apply from: 'mon-radar-signing.gradle'"
if directive not in contents:
    gradle_file.write_text(contents.rstrip() + "\n\n" + directive + "\n", encoding="utf-8")
