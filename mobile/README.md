# Shajara - Family Tree Mobile App

A comprehensive React Native mobile application for managing family trees (shajara) with full CRUD operations and visual family tree representation.

## Features

### 🌳 Family Tree Management
- **Add Family Members**: Create new family members with detailed information
- **View Family Details**: See complete information about each family member
- **Edit Information**: Update family member details
- **Delete Members**: Remove family members from the tree
- **Family Relationships**: Track father, mother, spouse, and children relationships

### 📱 Modern UI/UX
- **Beautiful Design**: Modern, clean interface with intuitive navigation
- **Responsive Layout**: Optimized for mobile devices
- **Visual Indicators**: Color-coded gender and marital status
- **Search Functionality**: Find family members quickly
- **Statistics Dashboard**: Overview of family demographics

### 🔗 Family Tree Visualization
- **Tree View**: Visual representation of family relationships
- **Hierarchical Display**: Shows parent-child relationships
- **Interactive Navigation**: Tap to view details and edit
- **Connection Lines**: Visual family tree structure

### 📊 Data Management
- **Real-time Updates**: Immediate synchronization with backend
- **Data Validation**: Form validation and error handling
- **Offline Support**: Graceful handling of network issues
- **Data Persistence**: Secure data storage and retrieval

## Technical Stack

- **Framework**: React Native with Expo
- **Navigation**: Expo Router
- **UI Components**: React Native core components
- **Icons**: Expo Vector Icons (Ionicons)
- **Date Picker**: @react-native-community/datetimepicker
- **API Integration**: Custom API service layer
- **TypeScript**: Full type safety

## API Integration

The app integrates with a RESTful API for family tree data management:

### Base URL
```
http://localhost/backend/api/person/
```

### Endpoints
- `GET /read.php` - Get all persons
- `GET /read_one.php?id={id}` - Get single person
- `POST /create.php` - Create new person
- `PUT /update.php` - Update person
- `PATCH /patch.php` - Partial update
- `DELETE /delete.php` - Delete person

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn
- Expo CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd shajara
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install additional dependencies**
   ```bash
   npm install @react-native-community/datetimepicker
   ```

4. **Configure API endpoint**
   - Update the `API_BASE_URL` in `app/services/api.ts`
   - Set to your backend server URL

5. **Start the development server**
   ```bash
   npm start
   ```

6. **Run on device/simulator**
   ```bash
   # For Android
   npm run android
   
   # For iOS
   npm run ios
   
   # For web
   npm run web
   ```

## Project Structure

```
shajara/
├── app/
│   ├── _layout.tsx          # Root layout configuration
│   ├── index.tsx            # Main family list screen
│   ├── add.tsx              # Add new family member
│   ├── tree.tsx             # Family tree visualization
│   ├── person/
│   │   └── [id].tsx         # Person detail view
│   ├── edit/
│   │   └── [id].tsx         # Edit person form
│   └── services/
│       └── api.ts           # API service layer
├── assets/                  # Static assets
├── package.json
└── README.md
```

## Usage Guide

### Adding a Family Member
1. Tap the "+" button on the main screen
2. Fill in the required information:
   - First name and last name
   - Gender (Male/Female)
   - Birth date
   - Marital status
   - Optional: Death date, family relationships
3. Tap "Saqlash" to save

### Viewing Family Details
1. Tap on any family member card
2. View complete information including:
   - Personal details
   - Family relationships
   - Children list
3. Use action buttons to edit or delete

### Family Tree View
1. Tap the tree icon in the header
2. Navigate through the hierarchical family structure
3. Tap on family members to view details
4. Use action buttons for quick access to edit/view

### Searching
1. Use the search bar on the main screen
2. Type name to filter family members
3. Results update in real-time

## Data Model

### Person Object
```typescript
interface Person {
  id: string;                    // UUID
  first_name: string;            // First name
  last_name: string;             // Last name
  birth_date: string;            // YYYY-MM-DD format
  gender: 'MALE' | 'FEMALE';     // Gender
  alive: 'SINGLE' | 'MARRIED' | 'DIVORCE'; // Marital status
  death_date: string | null;     // Optional death date
  father_id: string | null;      // Father's ID
  mother_id: string | null;      // Mother's ID
  spouse_id: string | null;      // Spouse's ID
  photo_url: string | null;      // Profile photo URL
  visible: boolean;              // Visibility flag
  created_date: string;          // Creation timestamp
  updated_date: string;          // Last update timestamp
}
```

## Features in Development

- **Photo Upload**: Profile picture management
- **Advanced Search**: Filter by age, gender, marital status
- **Family Tree Export**: PDF/Image export functionality
- **Offline Mode**: Full offline capability
- **Multi-language Support**: Internationalization
- **Family Events**: Birthdays, anniversaries tracking
- **Family Stories**: Text and media attachments

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Create an issue in the repository
- Contact the development team
- Check the documentation

---

**Shajara** - Keeping family connections alive through technology 🌳
