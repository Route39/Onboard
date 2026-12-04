def mask_aadhaar(aadhaar: str) -> str:
    return "XXXX-XXXX-" + aadhaar[-4:]


def normalize_reg_no(reg_no: str | None) -> str | None:
    return reg_no.upper().replace(" ", "") if reg_no else None
