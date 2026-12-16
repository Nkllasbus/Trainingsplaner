"""Datenmodelle: was rein kommt (Spielerprofil) und was raus geht (Trainingsplan)."""
from pydantic import BaseModel, Field


# ---------- Eingabe: kommt später aus deiner App ----------
class SpielerProfil(BaseModel):
    spieler_id: str
    alter: int
    liga: str = Field(description="z. B. Kreisliga, Bezirksliga, Landesliga, Oberliga, Regionalliga")
    position: str
    ziel: str = Field(description="Freitext, z. B. 'schneller werden', 'stabiler im Zweikampf'")
    trainingstage_pro_woche: int = Field(description="Zusätzliche Einheiten neben dem Mannschaftstraining")
    dauer_pro_einheit_min: int = 60
    equipment: list[str] = []
    verletzungen: list[str] = []
    spieltag: str = "Sonntag"
    mannschaftstraining_tage: list[str] = []
    zusatzinfos: str = ""


# ---------- Ausgabe: der fertige Plan ----------
class Uebung(BaseModel):
    name: str
    beschreibung: str = Field(description="Kurze Ausführungsanleitung")
    saetze: str
    wiederholungen_oder_dauer: str
    pause: str
    begruendung: str = Field(description="Warum diese Übung für dieses Ziel, in 1-2 Sätzen")
    quelle_titel: str
    quelle_url: str = Field(description="Exakt eine URL aus der Quellenliste der Recherche")
    evidenzstaerke: str = Field(description="'stark' (Meta-Analyse/Review), 'mittel' (RCT), 'schwach' (Einzelstudie/Expertenmeinung)")


class Einheit(BaseModel):
    tag: str
    titel: str
    aufwaermen: str
    uebungen: list[Uebung]
    hinweise: str


class Woche(BaseModel):
    woche: int
    schwerpunkt: str
    einheiten: list[Einheit]


class Trainingsplan(BaseModel):
    zusammenfassung: str = Field(description="2-4 Sätze: Ausgangslage, Strategie, erwarteter Effekt")
    dauer_wochen: int
    wochen: list[Woche]
    progression: str = Field(description="Wie der Spieler nach dem Plan weitermacht")
    sicherheitshinweise: str
