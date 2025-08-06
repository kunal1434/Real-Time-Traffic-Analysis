import streamlit as st
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
from scapy.all import *
from collections import defaultdict
import time
from datetime import datetime
import threading
import warnings
import logging
from typing import Dict, List, Optional
import socket

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

class PacketProcessor:
    """Process and analyze network packets"""

    def __init__(self):
        self.protocol_map = {
            1: 'ICMP',
            6: 'TCP', 
            17: 'UDP'
        }
        self.packet_data = []
        # Updated to start of 2025
        self.start_time = datetime(2025, 1, 1, 0, 0, 0)
        self.packet_count = 0
        self.lock = threading.Lock()

    def get_protocol_name(self, protocol_num: int) -> str:
        """Convert protocol number to name"""
        return self.protocol_map.get(protocol_num, f'OTHER({protocol_num})')

    def process_packet(self, packet) -> None:
        """Process a single packet and extract relevant information"""
        try:
            if IP in packet:
                with self.lock:
                    # Use current time but reference start_time for relative calculations
                    current_time = datetime.now()
                    packet_info = {
                        'timestamp': current_time,
                        'source': packet[IP].src,
                        'destination': packet[IP].dst,
                        'protocol': self.get_protocol_name(packet[IP].proto),
                        'size': len(packet),
                        'time_relative': (current_time - self.start_time).total_seconds()
                    }

                    # Add TCP-specific information
                    if TCP in packet:
                        packet_info.update({
                            'src_port': packet[TCP].sport,
                            'dst_port': packet[TCP].dport,
                            'tcp_flags': packet[TCP].flags
                        })

                    # Add UDP-specific information
                    elif UDP in packet:
                        packet_info.update({
                            'src_port': packet[UDP].sport,
                            'dst_port': packet[UDP].dport
                        })

                    self.packet_data.append(packet_info)
                    self.packet_count += 1

                    # Keep only last 10000 packets to prevent memory issues
                    if len(self.packet_data) > 10000:
                        self.packet_data.pop(0)

        except Exception as e:
            logger.error(f"Error processing packet: {str(e)}")

    def get_dataframe(self) -> pd.DataFrame:
        """Convert packet data to pandas DataFrame"""
        with self.lock:
            return pd.DataFrame(self.packet_data)

def create_visualizations(df: pd.DataFrame):
    """Create all dashboard visualizations"""
    if len(df) > 0:
        # Protocol distribution
        protocol_counts = df['protocol'].value_counts()
        fig_protocol = px.pie(
            values=protocol_counts.values,
            names=protocol_counts.index,
            title="Protocol Distribution"
        )
        st.plotly_chart(fig_protocol, use_container_width=True)

        # Packets timeline
        df['timestamp'] = pd.to_datetime(df['timestamp'])
        df_grouped = df.groupby(df['timestamp'].dt.floor('S')).size()
        fig_timeline = px.line(
            x=df_grouped.index,
            y=df_grouped.values,
            title="Packets per Second"
        )
        st.plotly_chart(fig_timeline, use_container_width=True)

        # Top source IPs
        top_sources = df['source'].value_counts().head(10)
        fig_sources = px.bar(
            x=top_sources.index,
            y=top_sources.values,
            title="Top Source IP Addresses"
        )
        st.plotly_chart(fig_sources, use_container_width=True)

def start_packet_capture():
    """Start packet capture in a separate thread"""
    processor = PacketProcessor()

    def capture_packets():
        try:
            sniff(prn=processor.process_packet, store=False)
        except Exception as e:
            logger.error(f"Error starting packet capture: {str(e)}")
            st.error("Failed to start packet capture. Make sure you're running with administrator privileges.")

    capture_thread = threading.Thread(target=capture_packets, daemon=True)
    capture_thread.start()

    return processor

def main():
    """Main function to run the dashboard"""
    st.set_page_config(page_title="Network Traffic Analysis 2025", layout="wide")

    # Header with 2025 branding
    st.title("🌐 Real-time Network Traffic Analysis Dashboard")
    st.markdown("**Version 2025.1** - Advanced Network Monitoring & Analysis")

    # Add disclaimer
    st.info("⚠️ **Administrator Notice**: This application requires administrator/root privileges to capture network packets. Make sure to run with 'sudo' on Linux/Mac or as Administrator on Windows.")

    # Initialize packet processor in session state
    if 'processor' not in st.session_state:
        with st.spinner("Initializing packet capture..."):
            st.session_state.processor = start_packet_capture()
            # Use 2025 start date
            st.session_state.start_time = datetime(2025, 1, 1, 0, 0, 0)
            st.session_state.capture_start = time.time()

    # Create dashboard layout
    col1, col2, col3 = st.columns(3)

    # Get current data
    df = st.session_state.processor.get_dataframe()

    # Display metrics
    with col1:
        st.metric("📊 Total Packets", len(df))
    with col2:
        duration = time.time() - st.session_state.capture_start
        st.metric("⏱️ Capture Duration", f"{duration:.2f}s")
    with col3:
        if len(df) > 0:
            avg_size = df['size'].mean()
            st.metric("📏 Avg Packet Size", f"{avg_size:.1f} bytes")
        else:
            st.metric("📏 Avg Packet Size", "0 bytes")

    # Display visualizations
    st.markdown("---")
    st.header("📈 Network Traffic Visualizations")
    create_visualizations(df)

    # Display recent packets
    st.markdown("---")
    st.subheader("📋 Recent Network Packets")
    if len(df) > 0:
        # Show more detailed packet information
        recent_packets = df.tail(15)[['timestamp', 'source', 'destination', 'protocol', 'size']]
        recent_packets['timestamp'] = recent_packets['timestamp'].dt.strftime('%H:%M:%S')
        st.dataframe(
            recent_packets,
            use_container_width=True,
            hide_index=True
        )
    else:
        st.info("No packets captured yet. Network activity will appear here once detected.")

    # Control panel
    st.markdown("---")
    col_refresh, col_clear = st.columns(2)

    with col_refresh:
        if st.button('🔄 Refresh Data', type="primary"):
            st.rerun()

    with col_clear:
        if st.button('🗑️ Clear Data'):
            if 'processor' in st.session_state:
                st.session_state.processor.packet_data = []
                st.session_state.processor.packet_count = 0
                st.success("Data cleared successfully!")
                st.rerun()

    # Footer
    st.markdown("---")
    st.markdown("**Network Traffic Analysis Dashboard 2025** | Built with Streamlit, Scapy & Plotly")

    # Auto refresh every 3 seconds
    time.sleep(3)
    st.rerun()

if __name__ == '__main__':
    main()
