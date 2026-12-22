"""エミュレーター上の結合テスト(adb + uiautomator)。

使い方: ANDROID_SERIAL=emulator-XXXX python3 scripts/e2e_android.py
アプリのデータを消してから始める。機内モードのまま実行する。
"""

import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET
from pathlib import Path

PACKAGE = "com.pochitashi.quicktap"
SHOTS = Path(__file__).resolve().parent.parent / "docs/store/screenshots"
ISOLATES = str.maketrans("", "", "\u2066\u2069")


def adb(*args: str) -> bytes:
    return subprocess.run(["adb", *args], check=True, capture_output=True, timeout=120).stdout


def nodes() -> list[dict]:
    for _ in range(5):
        adb("shell", "rm", "-f", "/sdcard/ui.xml")
        adb("shell", "uiautomator", "dump", "/sdcard/ui.xml")
        try:
            root = ET.fromstring(adb("exec-out", "cat", "/sdcard/ui.xml"))
        except (ET.ParseError, subprocess.CalledProcessError):
            time.sleep(1)
            continue
        return [n.attrib for n in root.iter("node")]
    raise AssertionError("画面を取得できない")


def labels(node: dict) -> list[str]:
    return [node.get(k, "").translate(ISOLATES) for k in ("text", "content-desc") if node.get(k)]


def find(pattern: str, timeout: float = 15) -> dict:
    end = time.time() + timeout
    while True:
        current = nodes()
        for node in current:
            if any(re.fullmatch(pattern, s, re.I) for s in labels(node)):
                return node
        if time.time() > end:
            seen = [s for n in current for s in labels(n)]
            raise AssertionError(f"'{pattern}' が無い。画面: {seen}")
        time.sleep(0.5)


def center(node: dict) -> tuple[str, str]:
    x1, y1, x2, y2 = map(int, re.findall(r"\d+", node["bounds"]))
    return str((x1 + x2) // 2), str((y1 + y2) // 2)


def tap(pattern: str) -> None:
    adb("shell", "input", "tap", *center(find(pattern)))
    time.sleep(0.6)


def hide_keyboard() -> None:
    time.sleep(1)
    # 出ていないのに「戻る」を押すと画面が閉じる
    if b"mInputShown=true" in adb("shell", "dumpsys", "input_method"):
        adb("shell", "input", "keyevent", "4")
        time.sleep(1)


def swipe_up() -> None:
    adb("shell", "input", "swipe", "500", "1500", "500", "500", "300")
    time.sleep(1)


def type_into(label: str, text: str, clear: int = 0) -> None:
    find(label)
    # 同じ文言の見出しではなく入力欄を押す
    field = next(n for n in nodes() if n.get("class", "").endswith("EditText") and label in labels(n) + [n.get("hint", "")])
    adb("shell", "input", "tap", *center(field))
    time.sleep(0.6)
    if clear:
        adb("shell", "input", "keyevent", "123", *["67"] * clear)
    adb("shell", "input", "text", text)
    time.sleep(0.5)


def shot(name: str) -> None:
    SHOTS.mkdir(parents=True, exist_ok=True)
    (SHOTS / f"{name}.png").write_bytes(adb("exec-out", "screencap", "-p"))


def launch() -> None:
    adb("shell", "am", "start", "-W", "-n", f"{PACKAGE}/.MainActivity")


def step(message: str) -> None:
    print("OK", message, flush=True)


def main() -> None:
    assert adb("shell", "settings", "get", "global", "airplane_mode_on").strip() == b"1", "機内モードにする"
    adb("shell", "pm", "clear", PACKAGE)
    adb("logcat", "-c")
    launch()
    find("USD 0\\.00")
    step("初回起動(機内モード・英語・サンプル4件)")

    tap("Item A, .*")
    tap("Item A, .*")
    tap("Item B, .*")
    find("USD 400\\.00")
    find("Item A × 2.*")
    shot("01-calculator")
    tap("Back 1")
    find("USD 200\\.00")
    step("加算・内訳・直前の取り消し")

    tap("Price")
    for key in "250.5":
        tap(re.escape(key))
    shot("02-manual-entry")
    tap("Add")
    find("USD 450\\.50")
    step("手入力")

    tap("Clear all")
    tap("Clear all")
    find("USD 0\\.00")
    step("全消去(確認あり)")

    tap(".*Items")
    tap(".*New item")
    type_into("Name", "Water")
    type_into("Price", "0.1")
    hide_keyboard()
    find("Blue: Item A")  # どの色を使っているかが分かる
    shot("03-button-editor")
    tap(".*Save")
    tap(".*OK")
    for _ in range(3):
        tap("Water, .*")
    find("USD 0\\.30")
    find("Water × 3.*")
    step("品物の追加・色の使用状況・小数計算")

    tap(".*Items")
    swipe_up()  # 5件目は画面の下にある
    tap("Change item: Water.*")
    type_into("Name", "Tea", clear=8)
    hide_keyboard()
    tap(".*Save")
    find("Change item: Tea.*")
    tap("Change item: Item D.*")
    swipe_up()
    tap(".*Delete")
    tap(".*delete")
    find("Change item: Tea.*")
    assert not any(s.startswith("Change item: Item D") for n in nodes() for s in labels(n)), "削除できていない"
    tap(".*OK")
    step("編集と削除")

    tap(".*Settings")
    shot("04-settings")
    tap("Money.*")
    shot("05-currency")
    type_into("Search country or money", "Kenya")
    hide_keyboard()
    tap(".*KES – Kenyan Shilling.*")
    step("通貨一覧・検索・選択")

    current = "English"
    row = "Language"
    for language, settings, next_row, back in [
        ("Français", "Réglages", "Langue", "Retour"),
        ("Hausa", "Saituna", "Harshe", "Koma"),
        ("Èdè Yorùbá", "Ètò", "Èdè", "Padà"),
        ("Português", "Definições", "Idioma", "Voltar"),
        ("Bahasa Indonesia", "Setelan", "Bahasa", "Kembali"),
        ("Bahasa Melayu", "Tetapan", "Bahasa", "Kembali"),
        ("Filipino", "Settings", "Wika", "Bumalik"),
        ("Tiếng Việt", "Cài đặt", "Ngôn ngữ", "Quay lại"),
        ("ไทย", "ตั้งค่า", "ภาษา", "กลับ"),
        ("العربية", "الإعدادات", "اللغة", "رجوع"),
        ("Kiswahili", "Mipangilio", "Lugha", "Rudi"),
    ]:
        tap(f"{row}.*{current}")
        if current == "English":
            shot("06-language")
        for _ in range(3):
            if any(re.fullmatch(f"(✓ )?{language}", s) for n in nodes() for s in labels(n)):
                break
            swipe_up()
        tap(f"(✓ )?{language}")
        find(f".*{settings}")
        if language == "العربية":
            shot("07-arabic-rtl")
            assert int(center(find(f".*{back}"))[0]) > 540, "RTLで戻るボタンが右側にない"
        current, row = language, next_row
        step(f"言語 {language}")

    tap("Sera ya Faragha")
    find("Programu hii(.|\\n)*")
    tap(".*Rudi")
    tap(".*Rudi")
    tap("Item A, .*")
    find("KES 100\\.00")
    shot("08-swahili-calculator")
    step("プライバシー画面と別言語での計算")

    adb("shell", "am", "force-stop", PACKAGE)
    launch()
    find("KES 0\\.00")
    find(".*Mipangilio")
    find("Tea, KES 0\\.10")
    step("再起動後も言語・通貨・ボタンを保持")

    crashes = [line for line in adb("logcat", "-d").decode(errors="replace").splitlines()
               if "FATAL EXCEPTION" in line or re.search(r" E ReactNativeJS", line)]
    assert not crashes, "\n".join(crashes[:10])
    step("クラッシュ・JSエラーなし")


if __name__ == "__main__":
    try:
        main()
    except AssertionError as error:
        shot("failure")
        sys.exit(f"NG {error}")
