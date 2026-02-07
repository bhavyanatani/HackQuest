def tariff_key(from_country: str, to_country: str, sector: str) -> str:
    return f"{from_country}->{to_country}:{sector}"


def clamp_rate(rate: float) -> float:
    if rate < 0.0:
        return 0.0
    if rate > 0.30:
        return 0.30
    return rate


def set_tariff(state: dict, from_country: str, to_country: str, sector: str, rate: float):
    """
    Impose / overwrite a tariff.
    """
    key = tariff_key(from_country, to_country, sector)
    state["tariffs"][key] = clamp_rate(float(rate))


def get_tariff(state: dict, from_country: str, to_country: str, sector: str) -> float:
    key = tariff_key(from_country, to_country, sector)
    return float(state["tariffs"].get(key, 0.0))


def reduce_tariff(state: dict, from_country: str, to_country: str, sector: str, new_rate: float):
    """
    Reduce tariff only if it already exists and new_rate is smaller.
    """
    key = tariff_key(from_country, to_country, sector)
    current = float(state["tariffs"].get(key, 0.0))

    new_rate = clamp_rate(float(new_rate))

    if current == 0.0:
        return False

    if new_rate >= current:
        return False

    state["tariffs"][key] = new_rate
    return True


def remove_tariff(state: dict, from_country: str, to_country: str, sector: str):
    """
    Remove tariff completely.
    """
    key = tariff_key(from_country, to_country, sector)

    if key in state["tariffs"]:
        del state["tariffs"][key]
        return True

    return False
