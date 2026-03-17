import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { useOrderStore } from '../store';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';

type Props = {
  navigation: NativeStackNavigationProp<any>;
  route: RouteProp<{ params: { orderId: string } }, 'params'>;
};

const STATUS_COLORS: Record<string, string> = {
  PAID: '#007AFF',
  CONFIRMED: '#FF9500',
  PREPARING: '#FF9500',
  READY: '#34C759',
  DELIVERED: '#34C759',
  CANCELLED: '#FF3B30',
};

export const OrderStatusScreen: React.FC<Props> = ({ route }) => {
  const { orderId } = route.params;
  const { currentOrder, isLoading, fetchOrder } = useOrderStore();
  const [polling, setPolling] = useState(false);

  useEffect(() => {
    fetchOrder(orderId);
    
    const interval = setInterval(() => {
      fetchOrder(orderId);
    }, 5000);

    return () => clearInterval(interval);
  }, [orderId]);

  if (isLoading && !currentOrder) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  if (!currentOrder) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>Order not found</Text>
      </View>
    );
  }

  const statusColor = STATUS_COLORS[currentOrder.status] || '#666';

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Order Status</Text>
      <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
        <Text style={styles.statusText}>{currentOrder.status}</Text>
      </View>
      <Text style={styles.orderId}>Order #{currentOrder.id.substring(0, 8).toUpperCase()}</Text>
      <Text style={styles.total}>Total: ${currentOrder.total.toFixed(2)}</Text>
      
      <View style={styles.timeline}>
        {['PAID', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED'].map((status, index) => {
          const isActive = currentOrder.status === status || 
            (['PAID', 'CONFIRMED', 'PREPARING', 'READY', 'DELIVERED'].indexOf(currentOrder.status) > index);
          const isCurrent = currentOrder.status === status;
          
          return (
            <View key={status} style={styles.timelineItem}>
              <View style={[styles.dot, isActive && styles.dotActive, isCurrent && styles.dotCurrent]} />
              {index < 4 && <View style={[styles.line, isActive && styles.lineActive]} />}
              <Text style={[styles.timelineText, isActive && styles.timelineTextActive]}>
                {status}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  statusBadge: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    marginBottom: 16,
  },
  statusText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  orderId: {
    fontSize: 16,
    color: '#666',
    marginBottom: 8,
  },
  total: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 32,
  },
  timeline: {
    flexDirection: 'column',
    alignItems: 'flex-start',
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#ddd',
  },
  dotActive: {
    backgroundColor: '#007AFF',
    borderColor: '#007AFF',
  },
  dotCurrent: {
    width: 20,
    height: 20,
    borderRadius: 10,
  },
  line: {
    position: 'absolute',
    left: 7,
    top: 16,
    width: 2,
    height: 24,
    backgroundColor: '#ddd',
  },
  lineActive: {
    backgroundColor: '#007AFF',
  },
  timelineText: {
    marginLeft: 24,
    fontSize: 14,
    color: '#999',
  },
  timelineTextActive: {
    color: '#333',
    fontWeight: '600',
  },
  errorText: {
    fontSize: 18,
    color: '#FF3B30',
  },
});
