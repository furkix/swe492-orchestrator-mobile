import { useEffect, useState } from 'react';
import {
  StyleSheet, Text, View, FlatList, TouchableOpacity,
  Modal, Alert, ActivityIndicator, SafeAreaView, ScrollView
} from 'react-native';
import axios from 'axios';

const API = 'https://activate-ripeness-drool.ngrok-free.dev/api/requests';

const STATUS_COLORS = {
  PENDING: '#f59e0b',
  IN_REVIEW: '#3b82f6',
  APPROVED: '#22c55e',
  REJECTED: '#ef4444',
};

export default function App() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);

  const fetchRequests = async () => {
    try {
      const res = await axios.get(API);
      setRequests(res.data);
    } catch (e) {
      Alert.alert('Error', 'Could not connect to server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRequests(); }, []);

  const updateStatus = async (id, status) => {
    try {
      await axios.put(`${API}/${id}/status`, {
        status,
        comments: `Updated via mobile app`
      });
      setModalVisible(false);
      fetchRequests();
    } catch (e) {
      Alert.alert('Error', 'Could not update status');
    }
  };

  const total = requests.length;
  const pending = requests.filter(r => r.status === 'PENDING').length;
  const approved = requests.filter(r => r.status === 'APPROVED').length;
  const rejected = requests.filter(r => r.status === 'REJECTED').length;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Smart Document Orchestrator</Text>
        <Text style={styles.headerSub}>Altınbaş University — SWE492</Text>
      </View>

      <ScrollView horizontal style={styles.cards}>
        {[
          { label: 'Total', value: total, color: '#1F4E79' },
          { label: 'Pending', value: pending, color: '#f59e0b' },
          { label: 'Approved', value: approved, color: '#22c55e' },
          { label: 'Rejected', value: rejected, color: '#ef4444' },
        ].map(card => (
          <View key={card.label} style={styles.card}>
            <Text style={[styles.cardValue, { color: card.color }]}>{card.value}</Text>
            <Text style={styles.cardLabel}>{card.label}</Text>
          </View>
        ))}
      </ScrollView>

      {loading ? <ActivityIndicator size="large" color="#1F4E79" style={{ marginTop: 40 }} /> : (
        <FlatList
          data={requests}
          keyExtractor={item => item.id.toString()}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.item} onPress={() => {
              setSelected(item);
              setModalVisible(true);
            }}>
              <View style={styles.itemTop}>
                <Text style={styles.itemTitle} numberOfLines={2}>{item.requestTitle}</Text>
                <View style={[styles.badge, { backgroundColor: STATUS_COLORS[item.status] + '22' }]}>
                  <Text style={[styles.badgeText, { color: STATUS_COLORS[item.status] }]}>{item.status}</Text>
                </View>
              </View>
              <Text style={styles.itemSub}>👤 {item.requesterName}</Text>
              <Text style={styles.itemSub}>📁 {item.category} — {item.department}</Text>
              <Text style={styles.itemSub}>📅 {new Date(item.submissionDate).toLocaleDateString()}</Text>
            </TouchableOpacity>
          )}
        />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBg}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Update Status</Text>
            {selected && (
              <>
                <Text style={styles.modalSub}>{selected.requestTitle}</Text>
                <Text style={styles.modalInfo}>Requester: {selected.requesterName}</Text>
                <Text style={styles.modalInfo}>Category: {selected.category}</Text>
                <Text style={styles.modalInfo}>Ref: {selected.referenceNumber}</Text>
                <View style={styles.modalButtons}>
                  {['APPROVED', 'REJECTED', 'IN_REVIEW'].map(status => (
                    <TouchableOpacity
                      key={status}
                      style={[styles.modalBtn, { backgroundColor: STATUS_COLORS[status] }]}
                      onPress={() => updateStatus(selected.id, status)}
                    >
                      <Text style={styles.modalBtnText}>{status}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  header: { backgroundColor: '#1F4E79', padding: 20, paddingTop: 40 },
  headerTitle: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  headerSub: { color: '#93c5fd', fontSize: 12, marginTop: 4 },
  cards: { flexDirection: 'row', padding: 16, maxHeight: 110 },
  card: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginRight: 12, minWidth: 90, alignItems: 'center', elevation: 2 },
  cardValue: { fontSize: 28, fontWeight: 'bold' },
  cardLabel: { fontSize: 12, color: '#64748b', marginTop: 4 },
  list: { padding: 16 },
  item: { backgroundColor: 'white', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 },
  itemTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  itemTitle: { fontSize: 14, fontWeight: '600', color: '#1e293b', flex: 1, marginRight: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 12 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  itemSub: { fontSize: 12, color: '#64748b', marginTop: 3 },
  modalBg: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modal: { backgroundColor: 'white', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 },
  modalTitle: { fontSize: 18, fontWeight: 'bold', color: '#1F4E79', marginBottom: 8 },
  modalSub: { fontSize: 15, fontWeight: '600', marginBottom: 12 },
  modalInfo: { fontSize: 13, color: '#64748b', marginBottom: 4 },
  modalButtons: { marginTop: 16, gap: 10 },
  modalBtn: { padding: 14, borderRadius: 12, alignItems: 'center' },
  modalBtnText: { color: 'white', fontWeight: '700', fontSize: 14 },
  cancelBtn: { marginTop: 12, padding: 14, alignItems: 'center' },
  cancelText: { color: '#64748b', fontWeight: '600' },
});