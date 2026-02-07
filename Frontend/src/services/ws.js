class WebSocketService {
    constructor() {
        this.ws = null;
        this.url = import.meta.env.VITE_WS_URL || 'ws://127.0.0.1:8000/ws';
        this.listeners = new Set();
        this.statusListeners = new Set();
        this.reconnectTimeout = 3000;
        this.maxReconnectAttempts = 5;
        this.reconnectAttempts = 0;
        this.isConnected = false;
    }

    connect() {
        try {
            this.ws = new WebSocket(this.url);

            this.ws.onopen = () => {
                console.log('WebSocket Connected');
                this.isConnected = true;
                this.reconnectAttempts = 0;
                this.notifyStatusListeners('connected');
            };

            this.ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    this.notifyListeners(data);
                } catch (e) {
                    console.error('Error parsing WS message', e);
                }
            };

            this.ws.onclose = () => {
                this.isConnected = false;
                this.notifyStatusListeners('disconnected');
                this.attemptReconnect();
            };

            this.ws.onerror = (error) => {
                console.error('WebSocket Error', error);
                this.ws.close();
            };
        } catch (error) {
            console.error('WebSocket Connection Error', error);
            this.attemptReconnect();
        }
    }

    attemptReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            console.log(`Attempting reconnect ${this.reconnectAttempts}...`);
            setTimeout(() => this.connect(), this.reconnectTimeout);
        }
    }

    subscribe(callback) {
        this.listeners.add(callback);
        return () => this.listeners.delete(callback);
    }

    subscribeStatus(callback) {
        this.statusListeners.add(callback);
        return () => this.statusListeners.delete(callback);
    }

    notifyListeners(data) {
        this.listeners.forEach((listener) => listener(data));
    }

    notifyStatusListeners(status) {
        this.statusListeners.forEach((listener) => listener(status));
    }

    disconnect() {
        if (this.ws) {
            this.ws.close();
        }
    }
}

export const wsService = new WebSocketService();
export default wsService;
