import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    FlatList,
    Modal,
    SafeAreaView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { api, Person } from '../services/api';

interface PersonSelectorProps {
    visible: boolean;
    onClose: () => void;
    onSelect: (person: Person) => void;
    title: string;
    excludeId?: number;
}

export default function PersonSelector({
    visible,
    onClose,
    onSelect,
    title,
    excludeId,
}: PersonSelectorProps) {
    const [persons, setPersons] = useState<Person[]>([]);
    const [filteredPersons, setFilteredPersons] = useState<Person[]>([]);
    const [searchText, setSearchText] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (visible) {
            // Force refresh when modal opens
            setTimeout(() => {
                loadPersons();
            }, 50);
        }
    }, [visible]);

    useEffect(() => {
        if (searchText.trim() === '') {
            setFilteredPersons(persons.filter(p => p.id !== excludeId));
        } else {
            const filtered = persons.filter(
                p => p.id !== excludeId &&
                (p.ismi.toLowerCase().includes(searchText.toLowerCase()) ||
                 p.familiyasi.toLowerCase().includes(searchText.toLowerCase()) ||
                 `${p.ismi} ${p.familiyasi}`.toLowerCase().includes(searchText.toLowerCase()))
            );
            setFilteredPersons(filtered);
        }
    }, [searchText, persons, excludeId]);

    const loadPersons = async () => {
        try {
            setLoading(true);
            // Clear existing data first
            setPersons([]);
            setFilteredPersons([]);
            
            const persons = await api.getAllPersons();
            setPersons(persons);
        } catch (error) {
            Alert.alert('Xato', 'Odamlarni yuklashda xatolik yuz berdi');
        } finally {
            setLoading(false);
        }
    };

    const handleSelect = (person: Person) => {
        onSelect(person);
        onClose();
        setSearchText('');
        // Refresh the person list after selection
        loadPersons();
    };

    const renderPersonItem = ({ item }: { item: Person }) => (
        <TouchableOpacity
            style={styles.personItem}
            onPress={() => handleSelect(item)}
        >
            <View style={styles.personInfo}>
                <Text style={styles.personName}>
                    {item.ismi} {item.familiyasi}
                </Text>
                <Text style={styles.personDetails}>
                    {item.tugilgan_sanasi ? new Date(item.tugilgan_sanasi).toLocaleDateString('uz-UZ') : 'Tug\'ilgan sana yo\'q'}
                </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
    );

    return (
        <Modal
            visible={visible}
            animationType="slide"
            presentationStyle="pageSheet"
        >
            <SafeAreaView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={onClose} style={styles.closeButton}>
                        <Ionicons name="close" size={24} color="#333" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>{title}</Text>
                    <View style={styles.placeholder} />
                </View>

                <View style={styles.searchContainer}>
                    <View style={styles.searchInputContainer}>
                        <Ionicons name="search" size={20} color="#999" style={styles.searchIcon} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Qidirish..."
                            value={searchText}
                            onChangeText={setSearchText}
                            placeholderTextColor="#999"
                        />
                    </View>
                </View>

                <FlatList
                    data={filteredPersons}
                    renderItem={renderPersonItem}
                    keyExtractor={(item) => item.id.toString()}
                    style={styles.list}
                    contentContainerStyle={styles.listContent}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Ionicons name="people-outline" size={48} color="#CCC" />
                            <Text style={styles.emptyText}>
                                {searchText ? 'Hech kim topilmadi' : 'Odamlar yo\'q'}
                            </Text>
                        </View>
                    }
                />
            </SafeAreaView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#E9ECEF',
    },
    closeButton: {
        width: 44,
        height: 44,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    placeholder: {
        width: 44,
    },
    searchContainer: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: 'white',
    },
    searchInputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        paddingHorizontal: 12,
    },
    searchIcon: {
        marginRight: 8,
    },
    searchInput: {
        flex: 1,
        height: 44,
        fontSize: 16,
        color: '#333',
    },
    list: {
        flex: 1,
    },
    listContent: {
        paddingBottom: 20,
    },
    personItem: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 16,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F3F4',
    },
    personInfo: {
        flex: 1,
    },
    personName: {
        fontSize: 16,
        fontWeight: '500',
        color: '#333',
        marginBottom: 4,
    },
    personDetails: {
        fontSize: 14,
        color: '#666',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 60,
    },
    emptyText: {
        fontSize: 16,
        color: '#999',
        marginTop: 12,
    },
}); 