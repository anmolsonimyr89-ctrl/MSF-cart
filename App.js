 import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  FlatList,
  Image,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Linking,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  signInWithPhoneNumber,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from './firebaseConfig';

const UPI_ID = '9171720181@ptsbi';
const MERCHANT_NAME = 'MS FOOD CART';

const MENU_ITEMS = [
  { id: '1', name: 'Tamatar chat', category: 'Chaat', price: 40, image: require('./tamatarchat.png') },
  { id: '2', name: 'Aloo Tikki Burger', category: 'Fast Food', price: 50, image: { uri: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500' } },
  { id: '3', name: 'Masala Maggi', category: 'Fast Food', price: 50, image: { uri: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=500' } },
  { id: '4', name: 'Pani Puri (Fulki 20 pcs)', category: 'Chaat', price: 50, image: require('./waterball.jpg') },
  { id: '5', name: 'Veg Momos (6 pcs)', category: 'Fast Food', price: 50, image: require('./momos.jpeg') },
  { id: '6', name: 'Tikiya chat', category: 'Chaat', price: 40, image: require('./tikiya chat.jpeg') },
  { id: '7', name: 'Noodles with garlic', category: 'Chinese', price: 100, image: require('./noodles.jpeg') },
  { id: '8', name: 'Manchurian with garlic (10 pcs)', category: 'Chinese', price: 100, image: require('./manchurian.jpeg') },
  { id: '9', name: 'Dahipuri', category: 'Chaat', price: 50, image: require('./Dahipuri.jpeg') },
  { id: '10', name: 'Paneer burger', category: 'Fast Food', price: 60, image: require('./tikiya chat.jpeg') },
  { id: '11', name: 'Sev puri', category: 'Chaat', price: 40, image: require('./Sev puri.jpeg') },
  { id: '12', name: 'Paneer chat', category: 'Chaat', price: 60, image: require('./paneer chat.jpeg') },
];

const CATEGORIES = ['All', 'Chaat', 'Fast Food', 'Chinese'];

export default function App() {
  const [user, setUser] = useState(null);
  const [customerName, setCustomerName] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [confirmObj, setConfirmObj] = useState(null);
  const [loginLoading, setLoginLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [cart, setCart] = useState({});

  // Payment Modal State
  const [paymentVisible, setPaymentVisible] = useState(false);

  // Support Modal State
  const [supportVisible, setSupportVisible] = useState(false);
  const [supportName, setSupportName] = useState('');
  const [supportPhone, setSupportPhone] = useState('');
  const [supportMessage, setSupportMessage] = useState('');
  const [sendingSupport, setSendingSupport] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const savedName = await AsyncStorage.getItem('customerName');
        if (savedName) setCustomerName(savedName);
        setSupportName(savedName || '');
        setSupportPhone(currentUser.phoneNumber || '');
      } else {
        setUser(null);
      }
    });
    return unsubscribe;
  }, []);

  const handleSendOtp = async () => {
    const cleaned = phoneInput.replace(/\D/g, '');
    if (cleaned.length !== 10) {
      Alert.alert('गलत नंबर', 'कृपया 10 अंकों का सही मोबाइल नंबर डालें।');
      return;
    }
    const fullPhone = `+91${cleaned}`;
    setLoginLoading(true);
    try {
      const confirmation = await signInWithPhoneNumber(auth, fullPhone);
      setConfirmObj(confirmation);
      setOtpSent(true);
      Alert.alert('OTP भेजा गया', `${fullPhone} पर 6 अंकों का OTP भेजा गया है।`);
    } catch (error) {
      Alert.alert(
        'OTP भेजने में समस्या',
        error.message || 'कृपया अपना नंबर और इंटरनेट कनेक्शन जाँचें।'
      );
    } finally {
      setLoginLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otpInput.length !== 6) {
      Alert.alert('गलत OTP', 'कृपया 6 अंकों का OTP डालें।');
      return;
    }
    setLoginLoading(true);
    try {
      if (confirmObj) {
        await confirmObj.confirm(otpInput);
      }
      if (customerName.trim()) {
        await AsyncStorage.setItem('customerName', customerName.trim());
      }
      setOtpSent(false);
      setOtpInput('');
      Alert.alert('स्वागत है!', 'आप सफलतापूर्वक लॉगिन हो गए हैं।');
    } catch (error) {
      Alert.alert('OTP गलत है', 'कृपया सही OTP डालकर दोबारा कोशिश करें।');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setPhoneInput('');
      setOtpInput('');
      setOtpSent(false);
      setConfirmObj(null);
    } catch (e) {
      Alert.alert('Error', 'लॉगआउट नहीं हो पाया।');
    }
  };

  const handleSendSupportMessage = async () => {
    if (!supportMessage.trim()) {
      Alert.alert('खाली मैसेज', 'कृपया अपनी समस्या या सवाल लिखें।');
      return;
    }
    setSendingSupport(true);
    try {
      await addDoc(collection(db, 'support_messages'), {
        name: supportName.trim() || customerName || 'Customer',
        phone: supportPhone.trim() || user?.phoneNumber || 'Not provided',
        message: supportMessage.trim(),
        createdAt: serverTimestamp(),
      });
      setSupportMessage('');
      setSupportVisible(false);
      Alert.alert(
        'मैसेज मिल गया!',
        'आपका मैसेज हमारी टीम को भेज दिया गया है। हम जल्द ही आपसे संपर्क करेंगे।'
      );
    } catch (error) {
      Alert.alert(
        'मैसेज नहीं गया',
        error.message || 'कृपया इंटरनेट कनेक्शन जाँचकर दोबारा कोशिश करें।'
      );
    } finally {
      setSendingSupport(false);
    }
  };

  const addToCart = (id) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] || 0) + 1 }));
  };

  const removeFromCart = (id) => {
    setCart((prev) => {
      const updated = { ...prev };
      if (updated[id] > 1) updated[id] -= 1;
      else delete updated[id];
      return updated;
    });
  };

  const getTotalItems = () => Object.values(cart).reduce((a, b) => a + b, 0);
  const getTotalPrice = () =>
    MENU_ITEMS.reduce((sum, item) => sum + (cart[item.id] || 0) * item.price, 0);

  const sendOrderOnWhatsApp = (paymentMethod = 'Cash / Pay on Delivery') => {
    const itemsList = MENU_ITEMS.filter((item) => cart[item.id] > 0)
      .map((item) => `${item.name} x ${cart[item.id]} = ₹${item.price * cart[item.id]}`)
      .join('\n');

    const total = getTotalPrice();
    const orderMsg = `नमस्ते MS FOOD CART!\n\nमेरा नाम: ${customerName || 'Customer'}\nमोबाइल: ${user?.phoneNumber || phoneInput}\nपेमेंट: ${paymentMethod}\n\nऑर्डर डिटेल:\n${itemsList}\n\nकुल राशि: ₹${total}`;
    const url = `https://wa.me/919171720181?text=${encodeURIComponent(orderMsg)}`;

    setPaymentVisible(false);
    Linking.openURL(url).catch(() => {
      Alert.alert('ऑर्डर तैयार है', orderMsg);
    });
  };

  const handlePayWithUPI = () => {
    const total = getTotalPrice();
    const upiUrl = `upi://pay?pa=${encodeURIComponent(UPI_ID)}&pn=${encodeURIComponent(MERCHANT_NAME)}&am=${total}&cu=INR&tn=${encodeURIComponent('MS Food Cart Order')}`;

    setPaymentVisible(false);
    Linking.openURL(upiUrl)
      .then(() => {
        Alert.alert(
          'UPI ऐप खुल गया',
          'पेमेंट पूरा करने के बाद कृपया WhatsApp पर ऑर्डर कन्फ़र्म कर दें।',
          [
            { text: 'बाद में', style: 'cancel' },
            {
              text: 'WhatsApp पर भेजें',
              onPress: () => sendOrderOnWhatsApp('Paid via UPI'),
            },
          ]
        );
      })
      .catch(() => {
        Alert.alert(
          'UPI ऐप नहीं मिला',
          'आपके फ़ोन में कोई UPI ऐप (PhonePe/GPay/Paytm) इंस्टॉल नहीं है।'
        );
      });
  };

  const filteredItems = MENU_ITEMS.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (!user) {
    return (
      <SafeAreaView style={styles.loginContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#e65100" />
        <View style={styles.loginCard}>
          <Text style={styles.loginTitle}>MS FOOD CART</Text>
          <Text style={styles.loginSubtitle}>मोबाइल नंबर और OTP से लॉगिन करें</Text>

          {!otpSent ? (
            <>
              <TextInput
                style={styles.input}
                placeholder="आपका नाम (Optional)"
                placeholderTextColor="#888"
                value={customerName}
                onChangeText={setCustomerName}
              />
              <TextInput
                style={styles.input}
                placeholder="10 अंकों का मोबाइल नंबर"
                placeholderTextColor="#888"
                keyboardType="phone-pad"
                maxLength={10}
                value={phoneInput}
                onChangeText={setPhoneInput}
              />
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={handleSendOtp}
                disabled={loginLoading}
              >
                <Text style={styles.primaryBtnText}>
                  {loginLoading ? 'OTP भेजा जा रहा है...' : 'OTP भेजें'}
                </Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.infoText}>+91 {phoneInput} पर भेजा गया OTP डालें</Text>
              <TextInput
                style={styles.input}
                placeholder="6 अंकों का OTP"
                placeholderTextColor="#888"
                keyboardType="number-pad"
                maxLength={6}
                value={otpInput}
                onChangeText={setOtpInput}
              />
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={handleVerifyOtp}
                disabled={loginLoading}
              >
                <Text style={styles.primaryBtnText}>
                  {loginLoading ? 'जाँच हो रही है...' : 'OTP वेरिफ़ाई करें'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setOtpSent(false)} style={{ marginTop: 12 }}>
                <Text style={styles.linkText}>नंबर बदलें</Text>
              </TouchableOpacity>
            </>
          )}

          <TouchableOpacity
            style={styles.supportOutlineBtn}
            onPress={() => setSupportVisible(true)}
          >
            <Text style={styles.supportOutlineText}>? Help & Support (ऐप मैसेज)</Text>
          </TouchableOpacity>
        </View>

        <Modal visible={supportVisible} animationType="slide" transparent>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.modalOverlay}
          >
            <View style={styles.modalContent}>
              <Text style={styles.modalTitle}>Help & Support</Text>
              <Text style={styles.modalSubtitle}>
                अपना सवाल या शिकायत नीचे लिखें—हमारा जवाब आपको जल्द मिलेगा।
              </Text>
              <TextInput
                style={styles.input}
                placeholder="आपका नाम"
                placeholderTextColor="#888"
                value={supportName}
                onChangeText={setSupportName}
              />
              <TextInput
                style={styles.input}
                placeholder="आपका मोबाइल नंबर"
                placeholderTextColor="#888"
                keyboardType="phone-pad"
                value={supportPhone}
                onChangeText={setSupportPhone}
              />
              <TextInput
                style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
                placeholder="अपना मैसेज यहाँ लिखें..."
                placeholderTextColor="#888"
                multiline
                value={supportMessage}
                onChangeText={setSupportMessage}
              />
              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={handleSendSupportMessage}
                disabled={sendingSupport}
              >
                <Text style={styles.primaryBtnText}>
                  {sendingSupport ? 'भेजा जा रहा है...' : 'मैसेज भेजें'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.cancelBtn}
                onPress={() => setSupportVisible(false)}
              >
                <Text style={styles.cancelBtnText}>बंद करें</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#e65100" />

      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>MS FOOD CART</Text>
          <Text style={styles.headerSub}>
            नमस्ते {customerName || user.phoneNumber || 'Customer'}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={() => {
              setSupportName(customerName || '');
              setSupportPhone(user.phoneNumber || '');
              setSupportVisible(true);
            }}
          >
            <Text style={styles.headerBtnText}>Support</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Text style={styles.headerBtnText}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          placeholder="डिश खोजें (जैसे Pani Puri, Maggi)..."
          placeholderTextColor="#888"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.categoryWrap}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[
                styles.categoryChip,
                selectedCategory === cat && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text
                style={[
                  styles.categoryText,
                  selectedCategory === cat && styles.categoryTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 12, paddingBottom: 100 }}
        renderItem={({ item }) => {
          const qty = cart[item.id] || 0;
          return (
            <View style={styles.card}>
              <Image source={item.image} style={styles.itemImage} />
              <View style={styles.cardInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemCategory}>{item.category}</Text>
                <Text style={styles.itemPrice}>₹{item.price}</Text>
              </View>
              <View style={styles.qtyBox}>
                {qty === 0 ? (
                  <TouchableOpacity
                    style={styles.addBtn}
                    onPress={() => addToCart(item.id)}
                  >
                    <Text style={styles.addBtnText}>Add</Text>
                  </TouchableOpacity>
                ) : (
                  <View style={styles.counterRow}>
                    <TouchableOpacity
                      style={styles.counterBtn}
                      onPress={() => removeFromCart(item.id)}
                    >
                      <Text style={styles.counterText}>-</Text>
                    </TouchableOpacity>
                    <Text style={styles.qtyValue}>{qty}</Text>
                    <TouchableOpacity
                      style={styles.counterBtn}
                      onPress={() => addToCart(item.id)}
                    >
                      <Text style={styles.counterText}>+</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          );
        }}
      />

      {getTotalItems() > 0 && (
        <View style={styles.cartBar}>
          <View>
            <Text style={styles.cartBarText}>
              {getTotalItems()} Items | ₹{getTotalPrice()}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.orderBtn}
            onPress={() => setPaymentVisible(true)}
          >
            <Text style={styles.orderBtnText}>Place Order</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Payment Option Modal (UPI + WhatsApp) */}
      <Modal visible={paymentVisible} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>ऑर्डर और पेमेंट चुनें</Text>
            <Text style={styles.modalSubtitle}>
              कुल राशि: ₹{getTotalPrice()} ({getTotalItems()} आइटम)
            </Text>

            <TouchableOpacity style={styles.upiBtn} onPress={handlePayWithUPI}>
              <Text style={styles.primaryBtnText}>
                💳 UPI से पेमेंट करें (PhonePe / GPay / Paytm)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.whatsappBtn}
              onPress={() => sendOrderOnWhatsApp('Cash / Pay on Delivery')}
            >
              <Text style={styles.primaryBtnText}>
                📲 WhatsApp पर ऑर्डर भेजें (COD)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setPaymentVisible(false)}
            >
              <Text style={styles.cancelBtnText}>रद्द करें</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* In-App Support Modal */}
      <Modal visible={supportVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalOverlay}
        >
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Help & Support</Text>
            <Text style={styles.modalSubtitle}>
              ऐप में ही अपना मैसेज भेजें—यह सीधे हमारे डेटाबेस में सेव हो जाएगा।
            </Text>
            <TextInput
              style={styles.input}
              placeholder="आपका नाम"
              placeholderTextColor="#888"
              value={supportName}
              onChangeText={setSupportName}
            />
            <TextInput
              style={styles.input}
              placeholder="आपका मोबाइल नंबर"
              placeholderTextColor="#888"
              keyboardType="phone-pad"
              value={supportPhone}
              onChangeText={setSupportMessage}
            />
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleSendSupportMessage}
              disabled={sendingSupport}
            >
              <Text style={styles.primaryBtnText}>
                {sendingSupport ? 'भेजा जा रहा है...' : 'मैसेज भेजें'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setSupportVisible(false)}
            >
              <Text style={styles.cancelBtnText}>बंद करें</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loginContainer: {
    flex: 1,
    backgroundColor: '#e65100',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loginCard: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    elevation: 6,
  },
  loginTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#e65100',
    textAlign: 'center',
  },
  loginSubtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 20,
    marginTop: 4,
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 10,
    textAlign: 'center',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    fontSize: 15,
    color: '#222',
    backgroundColor: '#fafafa',
  },
  primaryBtn: {
    backgroundColor: '#e65100',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkText: {
    color: '#e65100',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
  supportOutlineBtn: {
    marginTop: 18,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#e65100',
    alignItems: 'center',
  },
  supportOutlineText: {
    color: '#e65100',
    fontWeight: '600',
    fontSize: 14,
  },
  header: {
    backgroundColor: '#e65100',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  headerSub: {
    color: '#ffe0b2',
    fontSize: 13,
    marginTop: 2,
  },
  headerBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  logoutBtn: {
    backgroundColor: '#bf360c',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  headerBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  searchBox: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  searchInput: {
    backgroundColor: '#f2f2f2',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: '#222',
  },
  categoryWrap: {
    backgroundColor: '#fff',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: '#e65100',
  },
  categoryText: {
    color: '#444',
    fontWeight: '600',
    fontSize: 13,
  },
  categoryTextActive: {
    color: '#fff',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 10,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
  },
  itemImage: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: '#eee',
  },
  cardInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#222',
  },
  itemCategory: {
    fontSize: 12,
    color: '#888',
    marginTop: 2,
  },
  itemPrice: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#e65100',
    marginTop: 4,
  },
  qtyBox: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtn: {
    backgroundColor: '#e65100',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  counterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff3e0',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e65100',
  },
  counterBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  counterText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#e65100',
  },
  qtyValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#222',
    minWidth: 18,
    textAlign: 'center',
  },
  cartBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#1b5e20',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    elevation: 10,
  },
  cartBarText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  orderBtn: {
    backgroundColor: '#ff6f00',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 8,
  },
  orderBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    elevation: 8,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#222',
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#666',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 16,
  },
  upiBtn: {
    backgroundColor: '#5e35b1',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  whatsappBtn: {
    backgroundColor: '#25D366',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  cancelBtn: {
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  cancelBtnText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
});
            />
            <TextInput
              style={[styles.input, { height: 100, textAlignVertical: 'top' }]}
              placeholder="अपना मैसेज यहाँ लिखें..."
              placeholderTextColor="#888"
              multiline
              value={supportMessage}
              onChangeText={setSup               
