# 🧠 feature-rules.md v1 (Single Source of Truth)

## 🎯 PURPOSE

File này định nghĩa toàn bộ business logic của hệ thống quản lý nhà trọ.
AI Agent phải TUÂN THỦ tuyệt đối khi generate code.

---

# I. ROLE & PERMISSION

## Roles:

- `admin`
- `landlord`
- `tenant`

## Canonical values (áp dụng cho DB/API typing)

- DB/API dùng enum dạng `ADMIN | LANDLORD | TENANT` (uppercase).
- UI có thể hiển thị lowercase, nhưng mapping phải rõ ràng, không hardcode rải rác.

---

# I+. AUTH UI (USER APP)

## Login/Register theo role

- UI phải có:
  - `/login`: đăng nhập bằng email/phone + password
  - `/register`: đăng ký với role (LANDLORD | TENANT). `ADMIN` không tự đăng ký.
- Register:
  - validate: email hoặc phone bắt buộc, password min length
  - role default: `TENANT`

## Token handling

- Sau login:
  - lưu `accessToken`, `refreshToken` (nếu backend trả) vào storage
  - lưu `currentUser` (id, role) để dùng header/permission ở FE
- Refresh:
  - khi access token hết hạn/401 → gọi refresh để lấy token mới (không mock)
- Logout:
  - gọi backend logout + clear storage

## Permission UX

- UI không hiển thị action không thuộc role
- Khi bị 401/403:
  - toast lỗi + điều hướng về login (nếu cần)

## Permission Rules:

### Admin

* full access toàn hệ thống

### Landlord

* chỉ quản lý dữ liệu thuộc về mình:

  * property
  * room
  * contract
  * invoice

### Tenant

* chỉ xem dữ liệu của chính mình:

  * contract
  * invoice
  * payment

---

# II. USER

## Create User

* email phải unique
* password phải được hash (`bcrypt`)
* default role = `tenant`
* status = `active`

## Update User

* không cho update email thành email đã tồn tại
* không cho update role (trừ admin)

## Delete User

* soft delete (status = `blocked`)

---

# III. LANDLORD

## Create Landlord

* user phải tồn tại
* user.role phải được update = `landlord`
* mỗi user chỉ có 1 landlord profile

---

# IV. PROPERTY

## Create Property

* chỉ landlord được phép
* property phải thuộc landlord_id

### Required fields (landlord input)

- name
- address (bắt buộc để tenant xem)

## Update Property

* chỉ owner được update

## Delete Property

* chỉ được xoá khi:

  * không có room
  * hoặc tất cả room = available

---

# V. ROOM

## Create Room

* phải thuộc property
* status mặc định = available

### Required fields (landlord input)

- room_number / name
- address: lấy từ property (không hardcode ở room)
- max_people (giới hạn số người / phòng)
- base_price (tiền thuê)
- area (nếu có)

### Optional pricing fields (advanced)

- weekend_price
- seasonal_price

## Update Room

* không cho sửa nếu đang có contract active

## Delete Room

* chỉ xoá khi:

  * không có contract
  * hoặc contract đã ended

---

# V-. TENANT BROWSE & RENT (NEW)

## Browse properties/rooms (tenant)

### Scope

- tenant chỉ xem các phòng có thể thuê:
  - room.status = `available` (hoặc `reserved` nếu policy cho phép hiển thị “đã đặt”)
  - không hiển thị `maintenance` như option thuê

### Filters

- theo property/address
- price range
- area
- status
- max_people (>= số người cần)

### Output data (list)

- property: id, name, address
- room: id, room_number, status, max_people, base_price, area

## Rent flow (tenant)

### Option A: Booking trước (recommended)

- tenant tạo booking theo rules ở `V++`
- landlord confirm bằng cách tạo contract (assign tenant) → room `occupied`

### Option B: Thuê trực tiếp (direct contract)

- chỉ cho phép nếu rules được bật (config/policy)
- Conditions: giống create contract + check room.status = `available`
- Effects:
  - tạo contract
  - room.status → `occupied`

> Nếu UI chưa có “confirm booking”, tối thiểu phải có path tạo contract từ landlord (assign tenant) hoặc direct contract từ tenant (nếu bật).

# V+. ROOM STATUS MANAGEMENT (ADVANCED)

## Room Status (canonical)

- available
- reserved
- occupied
- maintenance

## Update Room Status

### Rules

- chỉ `landlord` được update
- không được set:
  - `occupied` → `available` (nếu còn contract `active`)
- `maintenance`:
  - không cho thuê
  - không tạo contract

---

# V++. ROOM BOOKING (ĐẶT PHÒNG)

## Create Booking

### Conditions

- room.status = `available`
- booking_date >= current_date

### Effects

- room.status → `reserved`

## Cancel Booking

### Effects

- room.status → `available`

## Auto Expire Booking

- nếu quá X giờ (config `booking_expire_time_hours`)
- auto:
  - booking = `cancelled`
  - room = `available`

---

# V+++. ROOM PRICING (DYNAMIC)

## Dynamic Pricing Fields

- base_price
- weekend_price
- seasonal_price

## Rules

- nếu cuối tuần → dùng weekend_price
- nếu có season → override (seasonal_price ưu tiên cao nhất)

---

# V++++. SERVICE MANAGEMENT

## Services (baseline list)

- điện
- nước
- wifi
- gửi xe
- vệ sinh

## Table: services

- id
- name (unique)
- price
- type: fixed | usage

## Attach Service to Room

- mỗi room có nhiều service

## Billing Service

- fixed → cộng trực tiếp
- usage → tính theo consumption

---

# V+++++. MAINTENANCE REQUEST

## Create Request (Tenant)

- tenant gửi yêu cầu sửa chữa

### Fields

- room_id
- description
- priority: low | medium | high

## Landlord xử lý

- update status:
  - pending
  - in_progress
  - done

---

# VI. CONTRACT

## Create Contract

### Conditions:

* room.status phải = available
* tenant phải tồn tại
* start_date < end_date

### Effects:

* room.status → occupied
* contract.status → active

---

## Add Member (ở ghép)

* user phải tồn tại
* không trùng user trong cùng contract

---

## End Contract

### Effects:

* contract.status → ended
* room.status → available

---

# VI+. CONTRACT EXTENSION (ADVANCED)

## Extend Contract

### Conditions

- contract.status = `active`

### Effects

- update end_date

## Early Termination

### Effects

- contract.status → `ended`
- room.status → `available`

---

# VI++. DEPOSIT MANAGEMENT

## Deposit Rules

- khi tạo contract: phải có deposit

## Refund Deposit

### Conditions

- contract ended

### Logic

- refund = deposit - damage_fee - unpaid_invoice_total
- không cho refund nếu còn invoice unpaid

---

# VI+++. PENALTY SYSTEM (LATE PAYMENT)

## Late Payment Rules

- nếu quá due_date → apply penalty

## Penalty Config

- fixed amount
- hoặc % invoice

---

# VI++++. MULTI-TENANT ROOM

## Rules

- 1 room có thể nhiều tenant
- giới hạn max_people

## Validate

- không vượt max_people

---

# VII. INVOICE

## Generate Monthly Invoice

### Conditions:

* chỉ tạo cho contract.status = active

### Logic:

* mỗi contract 1 invoice / tháng
* không được tạo duplicate

---

## Invoice Items

### Required:

* rent

### Optional:

* electricity
* water
* service

---

## Calculate Total

* total_amount = sum(invoice_items)

---

# VII+. DASHBOARD METRICS (LANDLORD)

## Metrics

- total rooms
- occupied rooms
- revenue
- unpaid invoices

## Calculations

- Occupancy Rate = occupied / total

---

# VIII. UTILITIES

## Input

* electricity_old, electricity_new
* water_old, water_new

## Rules

* new >= old

## Calculate

* electricity_usage = new - old
* water_usage = new - old

---

# IX. PAYMENT

## Pay Invoice

### Conditions:

* invoice.status = unpaid

### Effects:

* payment.status = success
* invoice.status = paid

---

## Payment Method

* momo
* vnpay
* cash
* bank

---

# X. NOTIFICATION

## Trigger Events

### Create Notification khi:

* tạo invoice
* thanh toán thành công
* contract sắp hết hạn

### ADVANCED triggers

- booking created
- maintenance request created/updated
- contract expiring

---

## Rules

* mỗi user chỉ nhận notification liên quan tới mình

---

# XI. SEARCH & FILTER

## Room Search

* theo:

  * price
  * area
  * status
  * property

---

## Invoice Filter

* theo:

  * month
  * status

---

# XI+. TENANT MANAGEMENT (LANDLORD) + TREE UI (ADVANCED)

## 1) Tenant Management scope

- Landlord **chỉ thấy** tenant thuộc **property của mình**
- Tenant được coi là “thuộc landlord” khi:
  - có contract với room thuộc property của landlord, hoặc
  - có booking/maintenance request với room thuộc property của landlord (nếu cần hiển thị)

## 2) Tenant Status (canonical)

- `active`
- `inactive`
- `blocked`

> Mapping DB: có thể map sang `UserStatus` hoặc bảng profile riêng; nhưng API phải trả đúng canonical value để UI dùng ổn định.

## 3) View Tenant List (landlord)

### Scope

- chỉ tenant thuộc property của landlord

### Data yêu cầu (list item)

- tenant info (id, name/email/phone, status)
- room đang thuê (nếu có)
- contract status
- payment status (invoice: paid/unpaid)
- debt flag:
  - `debt = true` nếu tồn tại invoice `unpaid`

## 4) View Tenant Detail

- thông tin cá nhân
- danh sách contract
- lịch sử thanh toán
- trạng thái hiện tại:
  - đang thuê
  - đã rời đi

## 5) Assign Tenant to Room

### Conditions

- room.status = `available` **hoặc** (multi-tenant) chưa full `max_people`
- tenant **không** có contract `active` ở room khác

### Effects

- tạo contract
- update room.status → `occupied`

## 6) Remove Tenant

### a) End Contract

- contract.status → `ended`
- room → `available` (nếu không còn tenant active trong room)

### b) Kick Tenant (force)

- bắt buộc có `reason`
- log vào audit

## 7) Search & Filter Tenant

Filter theo:

- property
- room
- status
- debt (có nợ hay không)

---

## 8) Tree Structure (QUAN TRỌNG)

### Structure hiển thị

Landlord
└── Property
    └── Room
        └── Tenants

### Data Structure (API response shape)

```json
{
  "id": "property_id",
  "name": "Property A",
  "rooms": [
    {
      "id": "room_id",
      "room_number": "101",
      "status": "available | occupied | maintenance | reserved",
      "tenants": [
        {
          "id": "tenant_id",
          "name": "Nguyen Van A",
          "status": "active | inactive | blocked",
          "debt": true
        }
      ]
    }
  ]
}
```

### Rules

- chỉ load data thuộc landlord (ownership check bắt buộc)
- **lazy load**:
  - load properties trước
  - expand property → load rooms
  - expand room → load tenants

### Performance rules

- không load full tree 1 lần
- cache data ở FE (react-query)

---

## 9) Backend Support APIs (canonical)

> API path có thể đổi theo module, nhưng semantics/permission phải giữ.

- `GET /api/v1/landlord/tree`
  - trả tree theo format ở trên
  - hỗ trợ lazy load bằng query:
    - `level=properties|rooms|tenants`
    - `propertyId` (khi load rooms)
    - `roomId` (khi load tenants)
- `GET /api/v1/tenants/:id`
  - landlord chỉ xem tenant thuộc property mình
- `POST /api/v1/contracts`
  - assign tenant (create contract) theo Conditions/Effects

---

## 10) Edge cases (Tenant + Tree)

- tenant ở nhiều room (không cho phép)
- room vượt max capacity
- tenant có contract nhưng room bị delete (phải tránh bằng ràng buộc/soft delete + validate)

---

## 11) AI Instruction (Tenant + Tree)

Khi generate:

1. build API tree structure đúng shape UI cần
2. optimize query (join/include/select đúng scope)
3. support lazy loading (level-based)
4. không leak dữ liệu ngoài landlord scope

# XII. SYSTEM RULES

## Soft Delete

* không xoá dữ liệu vật lý
* dùng status flag

---

## Timestamp

* tất cả table phải có:

  * created_at
  * updated_at

---

## Ownership Check (BẮT BUỘC)

* mọi query phải check:

  * landlord_id hoặc user_id

---

# XII+. FILE MANAGEMENT

## Upload

- ảnh phòng
- hợp đồng (pdf)

## Rules

- lưu URL/reference
- không lưu raw file trong DB

---

# XII++. SYSTEM CONFIG

## Settings

- booking_expire_time_hours
- penalty_rate
- default_service_price

---

# XIII. EDGE CASES

* không cho tạo contract nếu room đã occupied
* không cho thanh toán invoice đã paid
* không cho xoá property khi còn room đang thuê
* không cho tạo invoice trùng tháng

## NEW edge cases (ADVANCED)

- không cho booking nếu room maintenance
- không cho extend contract nếu có booking mới (conflict)
- không cho refund deposit nếu còn invoice unpaid
- không cho tạo service trùng tên

---

# XIV. EXTENSION (FUTURE)

* multiple tenant in 1 contract
* discount invoice
* late fee
* auto payment

---

# XV. AI CODING INSTRUCTION

## Khi generate code:

BẮT BUỘC:

1. Validate toàn bộ conditions
2. Apply đúng effects (state change)
3. Check permission
4. Không bỏ qua edge cases

## UPDATED instruction (ADVANCED)

1. Check room status
2. Check booking conflict
3. Check contract state
4. Apply side effects:
   - update room
   - update contract
   - create notification

---

## Nếu thiếu logic:

* KHÔNG tự đoán
* PHẢI yêu cầu update rules trước

---

# END
