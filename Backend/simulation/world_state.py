SECTORS = ["tech", "agriculture", "energy", "auto", "manufacturing"]

WORLD_PRICES = {
    "tech": 200,
    "agriculture": 50,
    "energy": 100,
    "auto": 150,
    "manufacturing": 120
}

DEFAULT_COUNTRIES = {
    "USA": {
        "gdp": 20000,
        "welfare": 0,
        "political_pressure": 0.6,
        "imports": {
            "tech": 250,
            "agriculture": 300,
            "energy": 200,
            "auto": 150,
            "manufacturing": 200
        }
    },
    "China": {
        "gdp": 17000,
        "welfare": 0,
        "political_pressure": 0.7,
        "imports": {
            "tech": 300,
            "agriculture": 200,
            "energy": 250,
            "auto": 120,
            "manufacturing": 350
        }
    }
}

def create_initial_state():
    """
    Creates the initial simulation state.
    """
    state = {
        "round": 0,
        "countries": DEFAULT_COUNTRIES.copy(),
        "tariffs": {},       # key = "USA->China:tech"
        "trade_flows": {}    # key = "China->USA:tech"
    }

    # initialize base trade flows
    for exporter in DEFAULT_COUNTRIES:
        for importer in DEFAULT_COUNTRIES:
            if exporter != importer:
                for sector in SECTORS:
                    state["trade_flows"][f"{exporter}->{importer}:{sector}"] = 200

    return state
