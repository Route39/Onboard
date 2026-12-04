from enum import Enum


class City(str, Enum):
    TUP = "TUP"
    CBE = "CBE"
    BLR = "BLR"
    CHN = "CHN"


PHONE_RE = r"^[6-9]\d{9}$"
PAN_RE = r"^[A-Za-z]{5}[0-9]{4}[A-Za-z]$"
AADHAAR_RE = r"^\d{12}$"
VEHICLE_CODE_RE = r"^[A-Za-z0-9-]{2,20}$"
VIN_RE = r"^[A-HJ-NPR-Za-hj-npr-z0-9]{17}$"
LICENSE_RE = r"^[A-Za-z]{2}[0-9]{2}[ -]?[0-9]{11}$"
