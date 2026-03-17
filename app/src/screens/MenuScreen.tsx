import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { useMenuStore, useCartStore } from '../store';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

type Props = {
  navigation: NativeStackNavigationProp<any>;
};

export const MenuScreen: React.FC<Props> = ({ navigation }) => {
  const { items, isLoading, fetchMenu } = useMenuStore();
  const { addItem } = useCartStore();
  const [addingId, setAddingId] = useState<string | null>(null);

  useEffect(() => {
    fetchMenu();
  }, []);

  const handleAddToCart = async (menuItemId: string) => {
    setAddingId(menuItemId);
    try {
      await addItem(menuItemId, 1);
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
    setAddingId(null);
  };

  const renderItem = ({ item }: { item: any }) => (
    <View style={styles.menuItem}>
      <View style={styles.menuInfo}>
        <Text style={styles.menuName}>{item.name}</Text>
        {item.description && (
          <Text style={styles.menuDescription}>{item.description}</Text>
        )}
        <Text style={styles.menuPrice}>${item.price.toFixed(2)}</Text>
      </View>
      <TouchableOpacity
        style={[styles.addButton, !item.available && styles.addButtonDisabled]}
        onPress={() => handleAddToCart(item.id)}
        disabled={!item.available || addingId === item.id}
      >
        {addingId === item.id ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.addButtonText}>Add</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
      />
      <TouchableOpacity
        style={styles.cartButton}
        onPress={() => navigation.navigate('Cart')}
      >
        <Text style={styles.cartButtonText}>View Cart</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 16,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  menuInfo: {
    flex: 1,
  },
  menuName: {
    fontSize: 18,
    fontWeight: '600',
  },
  menuDescription: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },
  menuPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#007AFF',
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#007AFF',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  addButtonDisabled: {
    backgroundColor: '#ccc',
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  cartButton: {
    backgroundColor: '#34C759',
    padding: 16,
    margin: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cartButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
