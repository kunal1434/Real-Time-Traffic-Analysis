# Network Traffic Analysis Dashboard 2025

A real-time network traffic analysis dashboard built with Python, Streamlit, and Scapy. This project provides comprehensive network monitoring capabilities with interactive visualizations.

## 🚀 Features

- **Real-time Packet Capture**: Monitor live network traffic
- **Protocol Analysis**: Analyze TCP, UDP, ICMP, and other protocols
- **Interactive Visualizations**: 
  - Protocol distribution pie chart
  - Packets per second timeline
  - Top source IP addresses
- **Live Dashboard**: Auto-refreshing interface with real-time metrics
- **Detailed Packet View**: Recent packet information display

## 📋 Prerequisites

- Python 3.8 or newer
- Administrator/root privileges (required for packet capture)
- Basic understanding of networking concepts

## 🛠️ Installation

1. **Extract the project files**
2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

## 🚀 Usage

### Linux/macOS:
```bash
sudo streamlit run dashboard.py
```

### Windows:
1. Open Command Prompt as Administrator
2. Run:
   ```bash
   streamlit run dashboard.py
   ```

## 📊 Dashboard Components

### Metrics Panel
- Total packets captured
- Capture duration
- Average packet size

### Visualizations
1. **Protocol Distribution**: Pie chart showing protocol breakdown
2. **Traffic Timeline**: Line chart of packets per second
3. **Top Sources**: Bar chart of most active IP addresses

### Recent Packets Table
Displays the 15 most recent packets with:
- Timestamp
- Source IP
- Destination IP  
- Protocol type
- Packet size

## 🔧 Configuration

The application automatically:
- Captures packets on all available network interfaces
- Maintains a buffer of the last 10,000 packets
- Refreshes the dashboard every 3 seconds
- Uses 2025 as the baseline date for time calculations

## 🔒 Security Notes

- Requires administrator privileges for raw packet access
- Only analyzes packet headers, not payload content
- Data is stored temporarily in memory only
- No data is transmitted or stored externally

## 🚨 Troubleshooting

**Permission Errors**: Make sure you're running with administrator privileges

**No Packets Showing**: 
- Verify network activity is occurring
- Check firewall settings
- Ensure network interface is active

**Dependencies Issues**:
```bash
pip install --upgrade streamlit pandas scapy plotly
```

## 🔮 Future Enhancements

- Machine learning anomaly detection
- Geographical IP mapping
- Custom alert systems
- Packet payload analysis
- Export functionality
- Multi-interface support

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues.

---
**Network Traffic Analysis Dashboard 2025** - Built for modern network monitoring needs.
