"""Lokale Kopie eines abonnierten TUM-Kanals, Python 3, ohne Zusatzpakete."""
import base64
import datetime
import getpass
import json
import os
import sys
import urllib.parse
import urllib.request

API = "https://zulip.cit.tum.de/api/v1/"


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def api_client(email, key):
    token = base64.b64encode((email + ":" + key).encode()).decode("ascii")
    opener = urllib.request.build_opener(NoRedirect)

    def get(path, **params):
        url = API + path + "?" + urllib.parse.urlencode(params)
        req = urllib.request.Request(url, headers={"Authorization": "Basic " + token,
                                                  "User-Agent": "StudyOS/3.7"})
        with opener.open(req, timeout=20) as res:
            data = json.loads(res.read(8 * 1024 * 1024))
        if data.get("result") != "success":
            raise ValueError()
        return data
    return get


def snapshot(get, channel, name):
    narrow = [{"operator": "channel", "operand": channel}]
    data = get("messages", anchor="newest", include_anchor="false", num_before=100,
               num_after=0, apply_markdown="false", narrow=json.dumps(narrow))
    rows = []
    for m in data["messages"]:
        if m["type"] != "stream" or m["stream_id"] != channel:
            continue
        flags = m.get("flags", [])
        rows.append(dict(id=m["id"], topic=m["subject"], text=m["content"][:12000],
                         at=m["timestamp"], sender=m["sender_full_name"],
                         unread="flags" in m and "read" not in flags,
                         mentioned="mentioned" in flags or "wildcard_mentioned" in flags,
                         starred="starred" in flags))
    return dict(format="studyos-zulip-1", channelId=channel, channel=name, messages=rows)


def main():
    if not sys.stdin.isatty():
        sys.exit("Bitte direkt im Terminal starten.")
    print("StudyOS · Nur Lesezugriff auf zulip.cit.tum.de. Kein TUM-Passwort eingeben.")
    email = input("Zulip-E-Mail (wenn möglich für einen Bot): ").strip()
    if "@" not in email or ":" in email:
        sys.exit("Bitte die Zulip-E-Mail verwenden.")
    import warnings
    warnings.filterwarnings("error", category=getpass.GetPassWarning)
    get = api_client(email, getpass.getpass("Zulip-API-Schlüssel (verdeckt): ").strip())
    channels = {c["stream_id"]: c["name"] for c in get("users/me/subscriptions")["subscriptions"]
                if not c.get("is_archived")}
    if not channels:
        sys.exit("Keine abonnierten Kanäle.")
    for channel, name in sorted(channels.items(), key=lambda pair: pair[1]):
        print(channel, "".join(c for c in name if c.isprintable()))
    chosen = int(input("Nummer eines Kanals: "))
    if chosen not in channels:
        sys.exit("Unbekannter Kanal.")
    data = snapshot(get, chosen, channels[chosen])
    if not data["messages"]:
        sys.exit("Keine Nachrichten in diesem Kanal.")
    filename = "studyos-zulip-{}-{}.json".format(chosen, datetime.datetime.now().strftime("%Y%m%d-%H%M%S"))
    with open(filename, "x", encoding="utf-8", opener=lambda p, flags: os.open(p, flags, 0o600)) as f:
        json.dump(data, f, ensure_ascii=False)
    print("Im Modul unter Zulip öffnen:", filename)
    print("Diese Datei enthält Nachrichtentexte. Bitte privat aufbewahren oder nach dem Lesen löschen.")


if __name__ == "__main__":
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError, getpass.GetPassWarning, EOFError):
        sys.exit("Abruf fehlgeschlagen. Prüfe Verbindung, Kanal, Zugriffsrechte und Eingaben.")
