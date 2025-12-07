import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  RefreshControl,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { api, Person } from './services/api';

export default function FamilyTreeScreen() {
  const [persons, setPersons] = useState<Person[]>([]);
  const [filteredPersons, setFilteredPersons] = useState<Person[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    loadPersons();
  }, []);

  // Refresh data when screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      // Force refresh with a small delay to ensure fresh data
      setTimeout(() => {
        loadPersons();
      }, 100);
    }, [])
  );

  useEffect(() => {
    filterPersons();
  }, [searchQuery, persons]);

  const loadPersons = async () => {
    try {
      setLoading(true);
      // Clear existing data first
      setPersons([]);
      setFilteredPersons([]);
      
      const data = await api.getAllPersons();
      setPersons(data);
    } catch (error) {
      Alert.alert('Xato', 'Ma\'lumotlarni yuklashda xatolik yuz berdi');
      console.error('Error loading persons:', error);
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadPersons();
    setRefreshing(false);
  };

  const filterPersons = () => {
    if (!searchQuery.trim()) {
      setFilteredPersons(persons);
      return;
    }

    const filtered = persons.filter(person =>
      person.ismi.toLowerCase().includes(searchQuery.toLowerCase()) ||
      person.familiyasi.toLowerCase().includes(searchQuery.toLowerCase())
    );
    setFilteredPersons(filtered);
  };

  const handleDeletePerson = (person: Person) => {
    Alert.alert(
      'O\'chirish',
      `${person.ismi} ${person.familiyasi} ni o\'chirishni xohlaysizmi?`,
      [
        { text: 'Bekor qilish', style: 'cancel' },
        {
          text: 'O\'chirish',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.deletePerson(person.id);
              Alert.alert('Muvaffaqiyatli', 'Shaxs o\'chirildi');
              // Refresh the list immediately
              loadPersons();
            } catch (error) {
              Alert.alert('Xato', 'O\'chirishda xatolik yuz berdi');
            }
          },
        },
      ]
    );
  };

  const renderPersonItem = ({ item }: { item: Person }) => (
    <TouchableOpacity
      style={styles.personCard}
      onPress={() => router.push(`/person/${item.id}` as any)}
    >
      <View style={styles.personInfo}>
        <View style={styles.avatarContainer}>
          {item.rasm_url ? (
            <Image 
              source={{ uri: `https://octo.mixmall.uz/${item.rasm_url}` }} 
              style={styles.avatar}
            />
          ) : (
            <View style={[styles.avatar, { backgroundColor: item.jinsi === 'erkak' ? '#4A90E2' : '#E91E63' }]}>
              <Text style={styles.avatarText}>
                {item.ismi.charAt(0)}{item.familiyasi.charAt(0)}
              </Text>
            </View>
          )}
        </View>
        
        <View style={styles.personDetails}>
          <Text style={styles.personName}>
            {item.ismi} {item.familiyasi}
          </Text>
          <Text style={styles.personInfo}>
            {new Date(item.tugilgan_sanasi).toLocaleDateString('uz-UZ')}
          </Text>
          <View style={styles.statusContainer}>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.vafot_sanasi) }]}>
              <Text style={styles.statusText}>{getStatusText(item.vafot_sanasi)}</Text>
            </View>
            <View style={[styles.genderBadge, { backgroundColor: item.jinsi === 'erkak' ? '#4A90E2' : '#E91E63' }]}>
              <Ionicons 
                name={item.jinsi === 'erkak' ? 'male' : 'female'} 
                size={12} 
                color="white" 
              />
            </View>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push(`/edit/${item.id}` as any)}
        >
          <Ionicons name="create-outline" size={20} color="#4A90E2" />
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => handleDeletePerson(item)}
        >
          <Ionicons name="trash-outline" size={20} color="#E74C3C" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  const getStatusColor = (vafot_sanasi: string | null) => {
    if (vafot_sanasi) return '#E74C3C'; // Vafot etgan
    return '#27AE60'; // Tirik
  };

  const getStatusText = (vafot_sanasi: string | null) => {
    if (vafot_sanasi) return 'Vafot etgan';
    return 'Tirik';
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Shajara</Text>
        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerButton}
            onPress={() => router.push('/tree')}
          >
            <Ionicons name="git-network-outline" size={20} color="#4A90E2" />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => router.push('/add')}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#95A5A6" />
          <TextInput
            style={styles.searchInput}
            placeholder="Qidirish..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholderTextColor="#95A5A6"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={20} color="#95A5A6" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>{persons.length}</Text>
          <Text style={styles.statLabel}>Jami</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {persons.filter(p => p.jinsi === 'erkak').length}
          </Text>
          <Text style={styles.statLabel}>Erkak</Text>
        </View>
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {persons.filter(p => p.jinsi === 'ayol').length}
          </Text>
          <Text style={styles.statLabel}>Ayol</Text>
        </View>
      </View>

      {/* Person List */}
      <FlatList
        data={filteredPersons}
        renderItem={renderPersonItem}
        keyExtractor={(item) => item.id.toString()}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#BDC3C7" />
            <Text style={styles.emptyText}>
              {loading ? 'Yuklanmoqda...' : 'Hech qanday shaxs topilmadi'}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E9ECEF',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#2C3E50',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'white',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    color: '#2C3E50',
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'white',
    marginBottom: 10,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  statLabel: {
    fontSize: 12,
    color: '#7F8C8D',
    marginTop: 4,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  personCard: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  personInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    marginRight: 15,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  personDetails: {
    flex: 1,
  },
  personName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginRight: 8,
  },
  statusText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '500',
  },
  genderBadge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 16,
    color: '#7F8C8D',
    marginTop: 16,
    textAlign: 'center',
  },
});
