def welfare_change(import_volume: float, world_price: float, tariff_rate: float) -> dict:
    """
    Welfare model:
    - Consumer loses due to price increase
    - Producer gains partially
    - Govt gains tariff revenue
    """
    new_price = world_price * (1 + tariff_rate)
    price_increase = new_price - world_price

    consumer_loss = import_volume * price_increase
    producer_gain = 0.5 * import_volume * price_increase
    govt_revenue = import_volume * world_price * tariff_rate

    total = -consumer_loss + producer_gain + govt_revenue

    return {
        "consumer_loss": -consumer_loss,
        "producer_gain": producer_gain,
        "govt_revenue": govt_revenue,
        "total": total
    }
