import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Image,
  TextInput,
  ScrollView,
  Linking,
} from 'react-native';

const MENU_ITEMS = [
  {
    id: '1',
    name: 'Tamatar chat',
    price: 40,
    category: 'Spicy Chat',
    image: require('./tamatarchat.png'),
  },
  {
    id: '2',
    name: 'Aloo Tikki Burger',
    price: 50,
    category: 'Burgers',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400',
  },
  {
    id: '3',
    name: 'Masala Maggi',
    price: 50,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=400',
  },
  {
    id: '4',
    name: 'Pani Puri (Fulki 20 pcs)',
    price: 50,
    category: 'Waterballs',
    image: require('./waterball.jpg'),
  },
  {
    id: '5',
    name: 'Veg Momos (6 pcs)',
    price: 50,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1625220194771-7ebdea0b70b9?w=400',
  },
  {
    id: '6',
    name: 'Tikiya chat',
    price: 40,
    category: 'Spicy Chat',
    image: require('./tikiya chat.jpeg'),
  },
  {
    id: '7',
    name: 'Noodles with garlic',
    price: 100,
    category: 'Snacks',
    image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=400',
  },
  {
    id: '8',
    name: 'Manchurian with garlic (10 pcs)',
    price: 100,
    category: 'Snacks',
    image: require('./manchurian.jpeg'),
  },
  {
    id: '9',
    name: 'Dahipuri',
    price: 50,
    category: 'Waterballs',
    image: require('./Dahipuri.jpeg'),
  },
  {
    id: '10',
    name: 'Paneer Burger',
    price: 60,
    category: 'Burgers',
    image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=400',
  },
  {
    id: '11',
    name: 'Sev Puri',
    price: 40,
    category: 'Spicy Chat',
    image: require('./Sev puri.jpeg'),
  },
  {
    id: '12',
    name: 'Paneer Chat',
    price: 60,
    category: 'Spicy Chat',
    image: require('./paneer chat.jpeg'),
  },
];

const CATEGORIES = ['All', 'Spicy Chat', 'Waterballs', 'Burgers', 'Snacks'];

export default function App() {
  const [cart, setCart] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const addToCart = (item) => {
    setCart((prev) => ({
      ...prev,
      [item.id]: prev[item.id]
        ? { ...prev[item.id], qty: prev[item.id].qty + 1 }
        : { ...item, qty: 1 },
    }));
  };

  const removeFromCart = (id) => {
    setCart((prev) => {
      const updated = { ...prev };
      if (!updated[id]) return prev;
      if (updated[id].qty > 1) {
        updated[id] = { ...updated[id], qty: updated[id].qty - 1 };
      } else {
        delete updated[id];
      }
      return updated;
    });
  };

  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesCategory =
      selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const cartItems = Object.values(cart);
  const totalCount = cartItems.reduce((sum, item) => sum + item.qty, 0);
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );

  // WhatsApp Order Integration
  const handlePlaceOrder = () => {
    const itemList = cartItems
      .map((item) => `• ${item.name} x${item.qty} = ₹${item.price * item.qty}`)
      .join('\n');

    const message = `*New Order - Street Bite Cart*\n\n${itemList}\n\n*Total Items:* ${totalCount}\n*Total Amount:* ₹${totalPrice}`;

    // Yahan 91 ke baad apna 10 digit WhatsApp number dalein
    const phone = '919171720181';
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    Linking.openURL(url).catch(() => {
      Alert.alert('Error', 'WhatsApp open nahi ho saka.');
    });

    setCart({});
  };

  const renderItem = ({ item }) => {
    const qty = cart[item.id]?.qty || 0;

    return (
      <View style={styles.card}>
        <View style={styles.leftContent}>
          <Image
            source={
              typeof item.image === 'string' ? { uri: item.image } : item.image
            }
            style={styles.foodImage}
          />
          <View style={styles.itemInfo}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.category}>{item.category}</Text>
            <Text style={styles.price}>₹{item.price}</Text>
          </View>
        </View>

        {qty === 0 ? (
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => addToCart(item)}
          >
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        ) : (
          <View style={styles.qtyContainer}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => removeFromCart(item.id)}
            >
              <Text style={styles.qtyBtnText}>-</Text>
            </TouchableOpacity>
            <Text style={styles.qtyText}>{qty}</Text>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => addToCart(item)}
            >
              <Text style={styles.qtyBtnText}>+</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Street Bite Cart</Text>
        <Text style={styles.headerSubtitle}>Fresh & Hot Food</Text>

        <TextInput
          style={styles.searchInput}
          placeholder="Search food (e.g. Dahipuri, Paneer, Maggi)..."
          placeholderTextColor="#9ca3af"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.categoryWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoryContainer}
        >
          {CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[
                  styles.categoryBtn,
                  isSelected && styles.categoryBtnActive,
                ]}
                onPress={() => setSelectedCategory(cat)}
              >
                <Text
                  style={[
                    styles.categoryBtnText,
                    isSelected && styles.categoryBtnTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Koi food item nahi mila!</Text>
        }
      />

      {totalCount > 0 && (
        <View style={styles.cartBar}>
          <View>
            <Text style={styles.cartCount}>{totalCount} item(s)</Text>
            <Text style={styles.cartTotal}>₹{totalPrice}</Text>
          </View>
          <TouchableOpacity style={styles.orderBtn} onPress={handlePlaceOrder}>
            <Text style={styles.orderBtnText}>Place Order</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f4f6' },
  header: {
    backgroundColor: '#1f2937',
    padding: 20,
    paddingTop: 48,
    paddingBottom: 16,
  },
  headerTitle: { color: '#fff', fontSize: 22, fontWeight: 'bold' },
  headerSubtitle: { color: '#d1d5db', fontSize: 13, marginTop: 2 },
  searchInput: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 14,
    fontSize: 15,
    color: '#111827',
  },
  categoryWrapper: {
    backgroundColor: '#fff',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  categoryContainer: {
    paddingHorizontal: 16,
  },
  categoryBtn: {
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    marginRight: 8,
  },
  categoryBtnActive: {
    backgroundColor: '#059669',
  },
  categoryBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  categoryBtnTextActive: {
    color: '#fff',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 2,
  },
  leftContent: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  foodImage: {
    width: 70,
    height: 70,
    borderRadius: 10,
    marginRight: 12,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: { fontSize: 16, fontWeight: '600', color: '#111827' },
  category: { fontSize: 12, color: '#6b7280', marginTop: 2 },
  price: { fontSize: 15, fontWeight: 'bold', color: '#059669', marginTop: 6 },
  addBtn: {
    backgroundColor: '#059669',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  addBtnText: { color: '#fff', fontWeight: 'bold' },
  qtyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#e5e7eb',
    borderRadius: 8,
  },
  qtyBtn: { paddingVertical: 6, paddingHorizontal: 14 },
  qtyBtnText: { fontSize: 18, fontWeight: 'bold', color: '#111827' },
  qtyText: { fontSize: 15, fontWeight: 'bold', paddingHorizontal: 4 },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
    color: '#6b7280',
  },
  cartBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#111827',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    paddingBottom: 24,
  },
  cartCount: { color: '#9ca3af', fontSize: 12 },
  cartTotal: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  orderBtn: {
    backgroundColor: '#10b981',
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 8,
  },
  orderBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 15 },
});
