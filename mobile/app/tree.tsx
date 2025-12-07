import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    RefreshControl,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { api, Person } from './services/api';

interface TreeNode {
  person: Person;
  children: TreeNode[];
  level: number;
}

export default function FamilyTreeScreen() {
  const [persons, setPersons] = useState<Person[]>([]);
  const [treeData, setTreeData] = useState<TreeNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedPerson, setSelectedPerson] = useState<Person | null>(null);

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
    if (persons.length > 0) {
      buildFamilyTree();
    }
  }, [persons]);

  const loadPersons = async () => {
    try {
      setLoading(true);
      // Clear existing data first
      setPersons([]);
      setTreeData([]);
      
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

  const buildFamilyTree = () => {
    const personMap = new Map<number, Person>();
    persons.forEach(person => personMap.set(person.id, person));

    // Find root nodes (people without parents)
    const rootNodes: TreeNode[] = [];
    const processedIds = new Set<number>();

    persons.forEach(person => {
      if (!person.ota_id && !person.ona_id && !processedIds.has(person.id)) {
        const rootNode = buildTreeNode(person, personMap, processedIds, 0);
        if (rootNode) {
          rootNodes.push(rootNode);
        }
      }
    });

    // If no root nodes found, create a flat list
    if (rootNodes.length === 0) {
      const flatNodes: TreeNode[] = persons.map(person => ({
        person,
        children: [],
        level: 0,
      }));
      setTreeData(flatNodes);
    } else {
      setTreeData(rootNodes);
    }
  };

  const buildTreeNode = (
    person: Person,
    personMap: Map<number, Person>,
    processedIds: Set<number>,
    level: number
  ): TreeNode | null => {
    if (processedIds.has(person.id)) {
      return null;
    }

    processedIds.add(person.id);
    const children: TreeNode[] = [];

    // Find children
    persons.forEach(child => {
      if ((child.ota_id === person.id || child.ona_id === person.id) && 
          !processedIds.has(child.id)) {
        const childNode = buildTreeNode(child, personMap, processedIds, level + 1);
        if (childNode) {
          children.push(childNode);
        }
      }
    });

    return {
      person,
      children,
      level,
    };
  };

  const renderTreeNode = (node: TreeNode, index: number) => {
    const { person, children, level } = node;
    const isSelected = selectedPerson?.id === person.id;

    return (
      <View key={`${person.id}-${index}`} style={styles.treeNode}>
        <View style={styles.nodeContainer}>
          {/* Connection lines */}
          {level > 0 && (
            <View style={[styles.connectionLine, { height: 20 }]} />
          )}
          
          {/* Person card */}
          <TouchableOpacity
            style={[styles.personCard, isSelected && styles.selectedPersonCard]}
            onPress={() => {
              setSelectedPerson(isSelected ? null : person);
            }}
          >
            {person.rasm_url ? (
              <Image 
                source={{ uri: `https://octo.mixmall.uz/${person.rasm_url}` }} 
                style={styles.avatar}
              />
            ) : (
              <View style={[styles.avatar, { backgroundColor: person.jinsi === 'erkak' ? '#4A90E2' : '#E91E63' }]}>
                <Text style={styles.avatarText}>
                  {person.ismi.charAt(0)}{person.familiyasi.charAt(0)}
                </Text>
              </View>
            )}
            
            <View style={styles.personInfo}>
              <Text style={styles.personName} numberOfLines={1}>
                {person.ismi} {person.familiyasi}
              </Text>
              <Text style={styles.personAge}>
                {calculateAge(person.tugilgan_sanasi, person.vafot_sanasi)} yosh
              </Text>
              <View style={styles.statusContainer}>
                <View style={[styles.statusBadge, { backgroundColor: getStatusColor(person.vafot_sanasi) }]}>
                  <Text style={styles.statusText}>{getStatusText(person.vafot_sanasi)}</Text>
                </View>
                <Ionicons 
                  name={person.jinsi === 'erkak' ? 'male' : 'female'} 
                  size={12} 
                  color={person.jinsi === 'erkak' ? '#4A90E2' : '#E91E63'} 
                />
              </View>
            </View>
          </TouchableOpacity>

          {/* Action buttons when selected */}
          {isSelected && (
            <View style={styles.actionButtons}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => router.push(`/person/${person.id}`)}
              >
                <Ionicons name="eye-outline" size={16} color="#4A90E2" />
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => router.push(`/edit/${person.id}`)}
              >
                <Ionicons name="create-outline" size={16} color="#27AE60" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Children */}
        {children.length > 0 && (
          <View style={styles.childrenContainer}>
            {children.map((child, childIndex) => (
              <View key={child.person.id} style={styles.childNode}>
                {renderTreeNode(child, childIndex)}
              </View>
            ))}
          </View>
        )}
      </View>
    );
  };

  const calculateAge = (birthDate: string, deathDate?: string | null) => {
    const birth = new Date(birthDate);
    const end = deathDate ? new Date(deathDate) : new Date();
    const age = end.getFullYear() - birth.getFullYear();
    const monthDiff = end.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && end.getDate() < birth.getDate())) {
      return age - 1;
    }
    return age;
  };

  const getStatusColor = (vafot_sanasi: string | null) => {
    if (vafot_sanasi) return '#E74C3C';
    return '#27AE60';
  };

  const getStatusText = (vafot_sanasi: string | null) => {
    if (vafot_sanasi) return 'Vafot etgan';
    return 'Tirik';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4A90E2" />
          <Text style={styles.loadingText}>Shajara yuklanmoqda...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F8F9FA" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#2C3E50" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Shajara Ko'rinishi</Text>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/add')}
        >
          <Ionicons name="add" size={24} color="white" />
        </TouchableOpacity>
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
        <View style={styles.statItem}>
          <Text style={styles.statNumber}>
            {persons.filter(p => p.vafot_sanasi).length}
          </Text>
          <Text style={styles.statLabel}>Vafot</Text>
        </View>
      </View>

      {/* Tree View */}
      <ScrollView 
        style={styles.treeContainer}
        contentContainerStyle={styles.treeContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {treeData.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Ionicons name="git-network-outline" size={64} color="#BDC3C7" />
            <Text style={styles.emptyText}>Shajara ma'lumotlari yo'q</Text>
            <Text style={styles.emptySubtext}>
              Yangi shaxslar qo'shish orqali shajara yarating
            </Text>
            <TouchableOpacity
              style={styles.addFirstButton}
              onPress={() => router.push('/add')}
            >
              <Ionicons name="add" size={20} color="white" />
              <Text style={styles.addFirstButtonText}>Birinchi shaxsni qo'shish</Text>
            </TouchableOpacity>
          </View>
        ) : (
          treeData.map((node, index) => renderTreeNode(node, index))
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#7F8C8D',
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
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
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
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  statLabel: {
    fontSize: 12,
    color: '#7F8C8D',
    marginTop: 4,
  },
  treeContainer: {
    flex: 1,
  },
  treeContent: {
    padding: 20,
    paddingBottom: 40,
  },
  treeNode: {
    marginBottom: 20,
  },
  nodeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  connectionLine: {
    width: 2,
    backgroundColor: '#E9ECEF',
    marginRight: 15,
  },
  personCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 12,
    flex: 1,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  selectedPersonCard: {
    borderWidth: 2,
    borderColor: '#4A90E2',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  personInfo: {
    flex: 1,
  },
  personName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2C3E50',
    marginBottom: 2,
  },
  personAge: {
    fontSize: 12,
    color: '#7F8C8D',
    marginBottom: 4,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    marginRight: 6,
  },
  statusText: {
    color: 'white',
    fontSize: 10,
    fontWeight: '500',
  },
  actionButtons: {
    flexDirection: 'row',
    marginLeft: 10,
  },
  actionButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F8F9FA',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 6,
  },
  childrenContainer: {
    marginLeft: 40,
    marginTop: 15,
  },
  childNode: {
    marginBottom: 15,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2C3E50',
    marginTop: 16,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#7F8C8D',
    marginTop: 8,
    textAlign: 'center',
    marginBottom: 24,
  },
  addFirstButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#4A90E2',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addFirstButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
}); 