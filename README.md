# DukaanSathi 🏪

DukaanSathi is a modern, fast, and user-friendly Point of Sale (POS) and Restaurant Management application built specifically for small Indian eateries, cafes, and shops. It is designed to work seamlessly offline, support multiple local languages (English, Hindi, Marathi), and provide a fast, app-like experience as a Progressive Web App (PWA).

## 🚀 Tech Stack

- **Frontend:** React 19, TanStack Start, Vite
- **Styling:** Tailwind CSS, Framer Motion (for smooth animations)
- **State Management & Data Fetching:** TanStack Query, React Context, LocalStorage
- **Backend & Database:** Supabase (PostgreSQL, Authentication, Realtime WebSockets)
- **Deployment:** Vercel (Edge-optimized serverless functions)

---

## ✨ Comprehensive Feature Breakdown

DukaanSathi is packed with features tailored for the Indian food-service industry. Here is exactly how every feature works:

### 1. Progressive Web App (PWA) & Offline Mode
- **How it works:** Users are prompted to "Install" DukaanSathi directly to their phone or desktop home screen without visiting an app store. 
- **Offline Resilience:** If the internet goes down, the app detects the drop (`window.addEventListener('offline')`). Bills and orders punched during this time are cached locally using LocalStorage. Once the internet returns, a background sync automatically pushes the queued bills to Supabase, ensuring zero data loss.

### 2. Multi-Language Support (i18n)
- **How it works:** The app features a native language switcher supporting English, Hindi, and Marathi. Menu item names can be stored with local translations in the database (`item_name_en`, `item_name_hi`, `item_name_mr`), allowing staff to read the menu in the language they are most comfortable with.

### 3. Smart POS Billing & Khata (Credit)
- **How it works:** Owners punch items into the cart from the Home Billing screen. The billing engine calculates the subtotal, applies flat or percentage-based discounts, and adds GST if enabled. 
- **Khata System:** If a regular customer pays partially, the POS allows the owner to record the "Amount Paid". The difference becomes a pending balance tied to that customer's phone number, effectively managing digital "Khata" ledgers.

### 4. Kitchen Display System (KDS)
- **How it works:** Designed for tablets mounted in the kitchen. When a Waiter or Owner punches an order, Supabase Realtime WebSockets instantly broadcast the ticket to the KDS screen. The kitchen staff sees a digital ticket and can tap to move its state from `Pending` -> `Preparing` -> `Ready`.

### 5. Waiter Mobile Application
- **How it works:** Waiters get a simplified, mobile-first interface. They select a table number, punch in the customer's order, and hit send. The ticket flies straight to the Kitchen Display System. Once the kitchen marks the food as `Ready`, the waiter's device gets a notification to serve the food.

### 6. Digital QR Menu
- **How it works:** Every shop gets a unique public slug (e.g., `dukaansathi.com/menu/my-cafe`). Owners can generate a QR code for this link and paste it on tables. Customers can scan the QR to view the live menu with accurate pricing and availability, translated into their preferred language.

### 7. Voice Input Navigation
- **How it works:** Staff can use microphone-based voice search to quickly find menu items (e.g., saying "Masala Dosa") instead of typing, drastically speeding up the billing process during rush hours.

### 8. Analytics & Dashboard
- **How it works:** The Owner's dashboard pulls realtime data from Supabase to display daily sales, most popular items, total GST collected, and pending Khata balances through beautiful charts and summary cards.

---

## 🏗️ Architecture & Data Flow

The application follows a role-based architecture built on top of Supabase's Row Level Security (RLS). 

### 1. User Roles
- **Owner (`owner`):** Full access to the shop. Can manage inventory, billing, staff, view analytics, and adjust shop settings.
- **Waiter (`waiter`):** Can view menus, take table orders via the Waiter Tablet/Phone UI, and send tickets to the kitchen.
- **Kitchen (`kitchen`):** Access to the KDS to view incoming food tickets and mark them as "Preparing" or "Ready".

### 2. Realtime Data Flow
1. **Order Creation:** A Waiter takes an order on their device or an Owner punches in a bill at the counter. The order is inserted into the Supabase `orders` and `order_items` tables.
2. **Broadcasting:** Supabase Realtime instantly broadcasts the new order to the Kitchen display. 
3. **Fulfillment:** The Kitchen marks the order as "Ready". Realtime websockets notify the Waiter and Owner interfaces that the food is ready to be served.
4. **Checkout:** The Owner generates the final bill, records the payment, and prints a receipt.

---

## 🧮 How Calculations Are Done

The billing engine runs purely on the client-side for blazing-fast responsiveness using React `useMemo` hooks to prevent unnecessary recalculations.

1. **Subtotal:** 
   The sum of all items in the cart multiplied by their respective quantities.
   `Subtotal = Σ (Item Price × Quantity)`

2. **Discounts:** 
   Discounts can be applied as either a flat amount (e.g., ₹50) or a percentage (e.g., 10%). 
   `Discount Amount = (Subtotal × Percentage) / 100` OR `Flat Discount`

3. **Taxes (GST):** 
   If GST is enabled in the shop settings, it is calculated on the discounted subtotal. Standard restaurant GST in India is usually 5%.
   `Taxable Amount = Subtotal - Discount Amount`
   `GST = Taxable Amount × (GST % / 100)`

4. **Grand Total:** 
   The final amount payable by the customer.
   `Total = Subtotal - Discount Amount + GST Amount`

---

## 📂 Project Structure

- `src/components/`: Reusable UI components (Buttons, Modals, Inputs).
  - `owner/`: Components specific to the Owner dashboard (Billing, Inventory, Settings).
  - `kitchen/`: Components for the Kitchen Display System.
  - `waiter/`: Components for the mobile-friendly Waiter UI.
- `src/routes/`: TanStack Start file-based routing directory. Defines the pages and URLs.
- `src/integrations/supabase/`: Supabase client initialization and database types.
- `src/lib/`: Utility functions, i18n language dictionaries, and formatters.
- `src/styles.css`: Global CSS and Tailwind directives.

## 🛠️ Local Development

1. **Install Dependencies:**
   ```bash
   npm install
   ```
2. **Environment Variables:**
   Create a `.env` file with your Supabase credentials:
   ```env
   VITE_SUPABASE_URL="your-supabase-url"
   VITE_SUPABASE_PUBLISHABLE_KEY="your-anon-key"
   ```
3. **Start Development Server:**
   ```bash
   npm run dev
   ```
4. **Build for Production:**
   ```bash
   npm run build
   ```
