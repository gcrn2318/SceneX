import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image, Alert } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import Colors from '@/constants/Colors';
import Theme from '@/constants/Theme';
import { Calendar, Search, Clock, FileText, ChevronDown, ChevronUp, Filter, Trash2, Video } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import * as SecureStore from 'expo-secure-store';
import { API_BASE_URL } from '@/constants/Config';

interface HistoryItem {
  id: string;
  date: string;
  type: string;
  title: string;
  image: string;
  primaryResult: string;
  confidence: number;
  description: string;
}

const isVideoUri = (uri: string) => /\.(mp4|avi|mov|gif|mkv|webm)(\?|$)/i.test(uri || '');

// History item details component
const HistoryItemDetails = ({ item, onClose, onDelete }: { item: HistoryItem, onClose: () => void, onDelete: () => void }) => {
  return (
    <Animated.View entering={FadeIn.duration(400)} style={styles.detailsContainer}>
      <View style={styles.detailsHeader}>
        <Text style={styles.detailsTitle}>{item.title}</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.deleteButton} onPress={onDelete}>
            <Trash2 color="#EF4444" size={20} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.closeButton} onPress={onClose}>
            <ChevronUp color={Colors.neutral[400]} size={20} />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.detailsContent}>
        {isVideoUri(item.image) ? (
          <View style={[styles.detailsImage, styles.videoPlaceholder]}>
            <Video color={Colors.primary[400]} size={48} />
          </View>
        ) : (
          <Image source={{ uri: item.image }} style={styles.detailsImage} />
        )}
        
        <View style={styles.detailsInfo}>
          <View style={styles.detailsInfoRow}>
            <Calendar size={16} color={Colors.neutral[400]} />
            <Text style={styles.detailsInfoText}>{item.date}</Text>
          </View>
          
          <View style={styles.detailsInfoRow}>
            <FileText size={16} color={Colors.neutral[400]} />
            <Text style={styles.detailsInfoText}>{item.type}</Text>
          </View>
          
          <View style={styles.detailsResultContainer}>
            <Text style={styles.detailsResultLabel}>Primary Result:</Text>
            <Text style={styles.detailsResultText}>{item.primaryResult}</Text>
          </View>
          
          <View style={styles.detailsConfidenceContainer}>
            <Text style={styles.detailsConfidenceLabel}>Confidence Score:</Text>
            <View style={styles.detailsConfidenceBadge}>
              <Text style={styles.detailsConfidenceText}>{(item.confidence * 100).toFixed(0)}%</Text>
            </View>
          </View>
        </View>
      </View>
    </Animated.View>
  );
};

export default function HistoryScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<HistoryItem | null>(null);
  const { user, signOut } = useAuth();

  useEffect(() => {
    if (user?.email) {
      loadHistory();
    }
  }, [user]);

  const loadHistory = async () => {
    if (!user?.email) return;
    
    try {
      const token = await SecureStore.getItemAsync('token');
      if (!token) {
        console.error('No auth token found');
        Alert.alert('Authentication Error', 'Please log in again.');
        signOut();
        return;
      }

      const response = await fetch(`${API_BASE_URL}/history/${encodeURIComponent(user.email)}`, {
        headers: {
          'Authorization': `Bearer ${token.trim()}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.status === 401) {
        console.error('Token expired or invalid');
        Alert.alert('Session Expired', 'Your session has expired. Please log in again.');
        signOut();
        return;
      }
      
      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Failed to load history: ${response.status} - ${errText}`);
      }
      
      const historyData = await response.json();
      setHistory(historyData);
    } catch (error) {
      console.error('Failed to load history:', error);
    }
  };

  const toggleFilter = (type: string | null) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    setFilterType(filterType === type ? null : type);
  };

  const handleDeleteItem = async (item: HistoryItem) => {
    if (!user?.email) return;

    Alert.alert(
      'Delete History Item',
      'Are you sure you want to delete this history item?',
      [
        {
          text: 'Cancel',
          style: 'cancel'
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const token = await SecureStore.getItemAsync('token');
              if (!token) {
                console.error('No auth token found');
                Alert.alert('Error', 'Please log in again.');
                return;
              }

              const response = await fetch(`${API_BASE_URL}/history/${item.id}`, {
                method: 'DELETE',
                headers: {
                  'Authorization': `Bearer ${token}`,
                  'Content-Type': 'application/json'
                }
              });
              
              if (response.status === 401) {
                Alert.alert('Session Expired', 'Please log in again.');
                return;
              }
              
              if (!response.ok) {
                throw new Error('Failed to delete history item');
              }
              
              setHistory(prevHistory => prevHistory.filter(h => h.id !== item.id));
              setSelectedItem(null);
              
              if (Platform.OS !== 'web') {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }
            } catch (error) {
              console.error('Failed to delete history item', error);
              Alert.alert('Error', 'Failed to delete history item. Please try again later.');
            }
          }
        }
      ]
    );
  };

  const handleItemPress = (item: HistoryItem) => {
    if (Platform.OS !== 'web') {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedItem(item);
  };

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.primaryResult.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterType ? item.type === filterType : true;
    
    return matchesSearch && matchesFilter;
  });

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
      <Animated.View entering={FadeIn.delay(300).duration(800)}>
        <Text style={styles.heading}>Analysis History</Text>
        <Text style={styles.subheading}>
          View all your past analyses and reports
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(400).duration(800)} style={styles.searchContainer}>
        <Search color={Colors.neutral[400]} size={20} style={styles.searchIcon} />
        <Animated.View style={styles.searchInputContainer}>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            style={styles.filterScrollView}
            contentContainerStyle={styles.filterScrollContent}
          >
            <TouchableOpacity 
              style={[
                styles.filterButton,
                filterType === 'AI Analysis' ? styles.activeFilterButton : null
              ]}
              onPress={() => toggleFilter('AI Analysis')}
            >
              <Text style={[
                styles.filterButtonText,
                filterType === 'AI Analysis' ? styles.activeFilterText : null
              ]}>
                AI Analysis
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.filterButton,
                filterType === 'Crime Classification' ? styles.activeFilterButton : null
              ]}
              onPress={() => toggleFilter('Crime Classification')}
            >
              <Text style={[
                styles.filterButtonText,
                filterType === 'Crime Classification' ? styles.activeFilterText : null
              ]}>
                Crime Classification
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[
                styles.filterButton,
                filterType === 'Feature Extraction' ? styles.activeFilterButton : null
              ]}
              onPress={() => toggleFilter('Feature Extraction')}
            >
              <Text style={[
                styles.filterButtonText,
                filterType === 'Feature Extraction' ? styles.activeFilterText : null
              ]}>
                Feature Extraction
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      </Animated.View>

      {selectedItem ? (
        <HistoryItemDetails 
          item={selectedItem} 
          onClose={() => setSelectedItem(null)}
          onDelete={() => handleDeleteItem(selectedItem)}
        />
      ) : (
        <View style={styles.historyList}>
          {filteredHistory.map((item, index) => (
            <Animated.View 
              key={item.id} 
              entering={FadeInDown.delay(400 + index * 100).duration(800)}
            >
              <TouchableOpacity
                style={styles.historyItem}
                onPress={() => handleItemPress(item)}
              >
                {isVideoUri(item.image) ? (
                  <View style={[styles.historyItemImage, styles.videoPlaceholder]}>
                    <Video color={Colors.primary[400]} size={32} />
                  </View>
                ) : (
                  <Image source={{ uri: item.image }} style={styles.historyItemImage} />
                )}
                
                <View style={styles.historyItemContent}>
                  <View style={styles.historyItemHeader}>
                    <Text style={styles.historyItemTitle} numberOfLines={1}>
                      {item.title}
                    </Text>
                    <ChevronDown 
                      color={Colors.neutral[400]} 
                      size={16} 
                      style={expandedItem === item.id ? styles.rotatedChevron : undefined}
                    />
                  </View>
                  
                  <View style={styles.historyItemMeta}>
                    <View style={styles.typeBadge}>
                      <Text style={styles.typeBadgeText}>{item.type}</Text>
                    </View>
                    
                    <View style={styles.dateContainer}>
                      <Clock size={12} color={Colors.neutral[500]} />
                      <Text style={styles.dateText}>{item.date}</Text>
                    </View>
                  </View>
                  
                  <View style={styles.historyItemResult}>
                    <Text style={styles.resultText}>{item.primaryResult}</Text>
                    <View style={styles.confidenceBadge}>
                      <Text style={styles.confidenceText}>{(item.confidence * 100).toFixed(0)}%</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
              
              {expandedItem === item.id && (
                <HistoryItemDetails 
                  item={item} 
                  onClose={() => setExpandedItem(null)} 
                  onDelete={() => handleDeleteItem(item)}
                />
              )}
            </Animated.View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.neutral[900],
  },
  contentContainer: {
    padding: Theme.SPACING.lg,
  },
  heading: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.xxl,
    color: Colors.neutral[100],
    marginBottom: Theme.SPACING.xs,
  },
  subheading: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[400],
    marginBottom: Theme.SPACING.lg,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.SPACING.lg,
  },
  searchIcon: {
    marginRight: Theme.SPACING.sm,
  },
  searchInputContainer: {
    flex: 1,
  },
  filterScrollView: {
    flexGrow: 0,
  },
  filterScrollContent: {
    paddingRight: Theme.SPACING.md,
  },
  filterButton: {
    backgroundColor: Colors.neutral[800],
    borderRadius: Theme.BORDER_RADIUS.round,
    paddingHorizontal: Theme.SPACING.md,
    paddingVertical: Theme.SPACING.sm,
    marginRight: Theme.SPACING.sm,
  },
  activeFilterButton: {
    backgroundColor: Colors.primary[800],
  },
  filterButtonText: {
    fontFamily: Theme.FONTS.body.medium,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[400],
  },
  activeFilterText: {
    color: Colors.neutral[100],
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Theme.SPACING.xxl,
  },
  emptyText: {
    fontFamily: Theme.FONTS.body.medium,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[500],
  },
  historyList: {
    marginBottom: Theme.SPACING.lg,
  },
  historyItem: {
    flexDirection: 'row',
    backgroundColor: Colors.neutral[800],
    borderRadius: Theme.BORDER_RADIUS.lg,
    marginBottom: Theme.SPACING.md,
    overflow: 'hidden',
  },
  historyItemImage: {
    width: 80,
    height: '100%',
  },
  historyItemContent: {
    flex: 1,
    padding: Theme.SPACING.md,
  },
  historyItemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.SPACING.xs,
  },
  historyItemTitle: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[100],
    flex: 1,
    marginRight: Theme.SPACING.sm,
  },
  rotatedChevron: {
    transform: [{ rotate: '180deg' }],
  },
  historyItemMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.SPACING.sm,
    flexWrap: 'wrap',
  },
  typeBadge: {
    backgroundColor: Colors.primary[900],
    borderRadius: Theme.BORDER_RADIUS.round,
    paddingHorizontal: Theme.SPACING.sm,
    paddingVertical: 2,
    marginRight: Theme.SPACING.sm,
  },
  typeBadgeText: {
    fontFamily: Theme.FONTS.body.medium,
    fontSize: Theme.FONT_SIZES.xs,
    color: Colors.primary[400],
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.xs,
    color: Colors.neutral[500],
    marginLeft: 4,
  },
  historyItemResult: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  resultText: {
    fontFamily: Theme.FONTS.body.semibold,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[300],
  },
  confidenceBadge: {
    backgroundColor: Colors.neutral[700],
    borderRadius: Theme.BORDER_RADIUS.round,
    paddingHorizontal: Theme.SPACING.sm,
    paddingVertical: 2,
  },
  confidenceText: {
    fontFamily: Theme.FONTS.body.semibold,
    fontSize: Theme.FONT_SIZES.xs,
    color: Colors.neutral[300],
  },
  detailsContainer: {
    backgroundColor: Colors.neutral[800],
    borderTopWidth: 1,
    borderTopColor: Colors.neutral[700],
    padding: Theme.SPACING.md,
    marginTop: -Theme.SPACING.md,
    marginBottom: Theme.SPACING.md,
    borderBottomLeftRadius: Theme.BORDER_RADIUS.lg,
    borderBottomRightRadius: Theme.BORDER_RADIUS.lg,
  },
  detailsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Theme.SPACING.md,
  },
  detailsTitle: {
    fontFamily: Theme.FONTS.heading.bold,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[100],
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  deleteButton: {
    marginRight: 12,
    padding: 4,
  },
  closeButton: {
    padding: Theme.SPACING.xs,
  },
  detailsContent: {
    flexDirection: 'row',
    marginBottom: Theme.SPACING.md,
  },
  detailsImage: {
    width: 120,
    height: 120,
    borderRadius: Theme.BORDER_RADIUS.md,
    marginRight: Theme.SPACING.md,
  },
  detailsInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  detailsInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Theme.SPACING.sm,
  },
  detailsInfoText: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[300],
    marginLeft: 8,
  },
  detailsResultContainer: {
    marginVertical: Theme.SPACING.sm,
  },
  detailsResultLabel: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[400],
    marginBottom: 4,
  },
  detailsResultText: {
    fontFamily: Theme.FONTS.body.semibold,
    fontSize: Theme.FONT_SIZES.md,
    color: Colors.neutral[100],
  },
  detailsConfidenceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  detailsConfidenceLabel: {
    fontFamily: Theme.FONTS.body.regular,
    fontSize: Theme.FONT_SIZES.sm,
    color: Colors.neutral[400],
  },
  detailsConfidenceBadge: {
    backgroundColor: Colors.primary[900],
    borderRadius: Theme.BORDER_RADIUS.round,
    paddingHorizontal: Theme.SPACING.sm,
    paddingVertical: 2,
  },
  detailsConfidenceText: {
    fontFamily: Theme.FONTS.body.semibold,
    fontSize: Theme.FONT_SIZES.xs,
    color: Colors.primary[400],
  },
  videoPlaceholder: {
    backgroundColor: Colors.neutral[700],
    alignItems: 'center',
    justifyContent: 'center',
  },
});