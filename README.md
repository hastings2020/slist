# 🛒 Voice Shopping List

A modern, voice-enabled shopping list web application with smart store categorization and location-aware features. Built with Next.js, AWS, and Alexa integration.

![Voice Shopping List](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![AWS](https://img.shields.io/badge/AWS-Amplify-orange)
![License](https://img.shields.io/badge/license-MIT-green)

## ✨ Features

### 🎤 Voice Input
- Real-time speech-to-text conversion using Web Speech API
- Natural language processing for commands
- Support for "add milk", "I need 2 pounds of chicken", etc.

### 🏪 Smart Store Categorization
- Automatic categorization by store (Costco, Walmart, Target, Whole Foods, etc.)
- AI-powered logic to determine which stores carry each item
- Manual override for store assignments

### 📍 Location-Aware Shopping
- "I'm at [Store Name]" command filters list
- Show only items available at current store
- Item count per store with visual stats

### 🎨 Modern UI/UX
- Clean, card-based layout
- Swipe-to-delete gestures
- Tap-to-edit functionality
- Color-coded store categories
- Responsive, mobile-first design
- Search and filter functionality

### 🔐 Secure & Scalable
- AWS Cognito authentication
- DynamoDB for data storage
- API Gateway + Lambda backend
- CloudFront distribution
- Production-ready architecture

### 🔊 Alexa Integration
- "Alexa, add milk to my shopping list"
- "Alexa, what's on my Costco list?"
- "Alexa, I'm at Trader Joe's, what do I need?"

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ and npm 9+
- AWS Account
- AWS CLI configured

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd slist

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your AWS credentials
```

### Development

```bash
# Run development server
npm run dev

# Open http://localhost:3000
```

### Deployment

```bash
# Deploy AWS infrastructure
cd infrastructure
chmod +x deploy.sh
./deploy.sh prod

# Deploy Lambda functions
cd ../lambda
npm install && npm run build && npm run deploy

# Build and deploy Next.js app
cd ..
npm run build
```

See [infrastructure/README.md](infrastructure/README.md) for detailed deployment instructions.

## 📁 Project Structure

```
slist/
├── src/
│   ├── app/                  # Next.js app directory
│   │   ├── page.tsx         # Main application page
│   │   ├── layout.tsx       # Root layout
│   │   └── globals.css      # Global styles
│   ├── components/          # React components
│   │   ├── ShoppingListApp.tsx
│   │   ├── VoiceInput.tsx
│   │   ├── StoreCard.tsx
│   │   ├── QuickAdd.tsx
│   │   ├── LocationSelector.tsx
│   │   └── ItemStats.tsx
│   ├── hooks/               # Custom React hooks
│   │   └── useShoppingList.ts
│   ├── types/               # TypeScript type definitions
│   │   └── index.ts
│   ├── utils/               # Utility functions
│   │   ├── storeCategorization.ts
│   │   └── nlp.ts
│   └── aws-config.ts        # AWS Amplify configuration
├── lambda/                  # AWS Lambda functions
│   └── src/
│       ├── items.ts         # CRUD operations
│       └── alexa.ts         # Alexa skill handler
├── infrastructure/          # AWS infrastructure
│   ├── cloudformation-template.yml
│   ├── deploy.sh
│   └── README.md
├── alexa-skill/            # Alexa Skill configuration
│   ├── skill.json
│   └── interactionModel.json
├── public/                 # Static assets
│   └── manifest.json       # PWA manifest
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.js
└── README.md
```

## 🏗️ Architecture

### Frontend
- **Framework**: Next.js 14 with React 18
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Animations**: Framer Motion
- **Voice**: Web Speech API
- **State Management**: React Hooks
- **Authentication**: AWS Amplify UI

### Backend
- **API**: AWS API Gateway (REST)
- **Compute**: AWS Lambda (Node.js)
- **Database**: DynamoDB
- **Authentication**: AWS Cognito
- **Storage**: S3 (for static assets)
- **CDN**: CloudFront

### Voice Integration
- **Web**: Web Speech API
- **Assistant**: Alexa Skills Kit
- **NLP**: Custom natural language processing

## 🎯 Key Features Explained

### Smart Categorization

The app uses a comprehensive item-to-store mapping system:

```typescript
// Examples:
"organic chicken" → Whole Foods
"bulk paper towels" → Costco
"cauliflower gnocchi" → Trader Joe's
"2 gallons of milk" → Costco
```

The categorization logic considers:
- Keywords (organic, bulk, specialty items)
- Quantities (bulk = Costco)
- Store-specific products
- Item categories

### Natural Language Processing

Supports various command formats:

```
"Add milk" → Adds milk to appropriate store
"I need 2 pounds of chicken" → Extracts quantity
"Add milk to Costco" → Override store assignment
"I'm at Walmart" → Filter to Walmart items
```

### Location-Aware Shopping

When you announce your location:
1. List filters to show only items from that store
2. Completed items can be checked off
3. Stats update to show progress
4. Other stores are hidden for focus

## 🔒 Security

- User authentication via AWS Cognito
- Secure API endpoints with JWT tokens
- Fine-grained IAM permissions
- Data encryption at rest (DynamoDB)
- HTTPS everywhere
- No sensitive data in client-side code

## 🎨 Customization

### Adding New Stores

Edit `src/types/index.ts`:

```typescript
export const STORES: Record<Store, StoreInfo> = {
  // Add your store here
  newstore: {
    name: 'newstore',
    displayName: 'New Store',
    color: '#FF0000',
    categories: ['groceries', 'fresh'],
  },
};
```

### Customizing Categorization

Edit `src/utils/storeCategorization.ts` to add new item mappings.

### Theming

Modify `tailwind.config.js` to change colors and styling.

## 📱 Progressive Web App (PWA)

The app is installable as a PWA:

1. Visit the site on mobile
2. Tap "Add to Home Screen"
3. Use like a native app

Features:
- Offline-capable (with service worker)
- App-like experience
- Push notifications (future)
- Background sync (future)

## 🧪 Testing

```bash
# Run type checking
npm run type-check

# Run linting
npm run lint

# Build for production
npm run build
```

## 🐛 Troubleshooting

### Voice Input Not Working

- Ensure you're using HTTPS (required for Web Speech API)
- Use Chrome, Edge, or Safari
- Grant microphone permissions

### AWS Connection Issues

- Check `.env.local` configuration
- Verify AWS credentials
- Check Cognito user pool settings
- Review API Gateway CORS settings

### Items Not Saving

- Check browser console for errors
- Verify Lambda function permissions
- Review DynamoDB table configuration
- Check CloudWatch logs

## 🗺️ Roadmap

- [ ] Shopping history analytics
- [ ] List sharing with family members
- [ ] Frequently bought items suggestions
- [ ] Price tracking integration
- [ ] Recipe-to-shopping-list conversion
- [ ] Barcode scanning
- [ ] Store maps and aisle navigation
- [ ] Meal planning integration

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Next.js team for the amazing framework
- AWS for reliable cloud infrastructure
- Amazon Alexa team for voice integration
- Community contributors

## 📞 Support

For issues and questions:
- Open an issue on GitHub
- Check [infrastructure/README.md](infrastructure/README.md) for deployment help
- Review AWS CloudWatch logs for backend issues

## 🌟 Star This Repository

If you find this project useful, please consider giving it a star! ⭐

---

**Built with ❤️ using Next.js, AWS, and TypeScript**
