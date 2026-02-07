from config.mongo_client import mongo_db

# Main collections
simulations_col = mongo_db["simulations"]
round_history_col = mongo_db["round_history"]
agent_logs_col = mongo_db["agent_logs"]
messages_col = mongo_db["messages"]
country_states_col = mongo_db["country_states"]
tariffs_col = mongo_db["tariffs"]
trade_flows_col = mongo_db["trade_flows"]
learning_col = mongo_db["learning_params"]
