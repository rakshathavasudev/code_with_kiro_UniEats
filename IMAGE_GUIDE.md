# 🖼️ Image Storage Guide for University Eats

## 📁 Directory Structure

### Created Directories:
```
src/
├── assets/
│   └── images/           ✅ Created
│       ├── restaurants/  (Create as needed)
│       ├── icons/        (Create as needed)
│       ├── logos/        (Create as needed)
│       └── avatars/      (Create as needed)

public/
├── images/              (Create as needed)
│   ├── static/          (Create as needed)
│   └── favicon.ico
```

## 🎯 Recommended Usage by Image Type

### **Restaurant Food Images**
**Location:** `src/assets/images/restaurants/`
```
bella-italia-pizza.jpg
sushi-world-roll.jpg
burger-house-burger.jpg
```

**Usage in components:**
```tsx
import pizzaImg from '../assets/images/restaurants/bella-italia-pizza.jpg';

<RestaurantCard
  name="Bella Italia"
  image={pizzaImg}
  // ... other props
/>
```

### **App Logo & Branding**
**Location:** `src/assets/images/logos/`
```
university-eats-logo.png
university-eats-icon.svg
```

**Usage:**
```tsx
import logo from '../assets/images/logos/university-eats-logo.png';

<div className="logo">
  <img src={logo} alt="University Eats" />
</div>
```

### **UI Icons (if using image icons)**
**Location:** `src/assets/images/icons/`
```
home-icon.svg
cart-icon.svg
profile-icon.svg
back-arrow.svg
```

### **Static/Public Images**
**Location:** `public/images/static/`
```
default-restaurant.jpg
placeholder-food.jpg
```

**Usage:**
```tsx
// Direct public path reference
<img src="/images/static/default-restaurant.jpg" alt="Restaurant" />
```

## 💡 Current App Integration

### For Restaurant Cards:
Since your app currently uses text overlays ("Pizza from Bella Italia"), you can:

1. **Add real food images:**
```tsx
// In RestaurantCard.tsx
interface RestaurantCardProps {
  name: string;
  cuisine: string;
  imageUrl: string;  // Add this
  status: string;
  statusColor?: string;
}

// Usage:
<div className="card-image" style={{ backgroundImage: `url(${imageUrl})` }}>
  <div className="status-tag">
    <span className="status-text">{status}</span>
  </div>
</div>
```

2. **Update your restaurant data:**
```tsx
// In HomeScreen.tsx
const restaurants = [
  {
    name: 'Bella Italia',
    cuisine: 'Italian',
    imageUrl: '/images/restaurants/bella-italia-pizza.jpg',
    status: 'Open Now'
  },
  // ... more restaurants
];
```

## 🔧 Image Optimization Tips

### **For Better Performance:**
1. **Use WebP format** for better compression
2. **Optimize image sizes** (recommend 300x200px for restaurant cards)
3. **Use lazy loading** for images below the fold

### **Implementation Example:**
```tsx
// Optimized image component
const OptimizedImage: React.FC<{src: string, alt: string}> = ({src, alt}) => (
  <img 
    src={src}
    alt={alt}
    loading="lazy"
    style={{
      width: '100%',
      height: '100px',
      objectFit: 'cover'
    }}
  />
);
```

## 📤 Adding Images to Your Project

### **Method 1: Direct File Copy**
1. Copy images to appropriate folders
2. Import and use in components

### **Method 2: Figma Export (Current Project)**
Since you have the Figma design, you can:
1. Export restaurant images from Figma
2. Save them in `src/assets/images/restaurants/`
3. Update component props to use real images

### **Method 3: Placeholder Images**
For development, use placeholder services:
```tsx
// Temporary placeholder
imageUrl: `https://picsum.photos/300/200?random=${index}`
```

## 🎨 Current Status

Your app is currently using:
- ✅ CSS background colors for image placeholders
- ✅ Text overlays for image descriptions  
- ✅ Proper styling structure ready for real images

**Next Steps:**
1. Add actual food images to `src/assets/images/restaurants/`
2. Update `RestaurantCard` component to use `imageUrl` prop
3. Replace text descriptions with real food photography

Would you like me to help you implement real image support in your restaurant cards?
