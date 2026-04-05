# QuanLySinhVien_2HDA

# 📋 PROJECT EXECUTION PLAN & BLUEPRINT
## Trích xuất 100% từ mã nguồn: `QuanLySinhVien_2HDA`
> ⚠️ **CHỈ THỊ THÉP**: Tài liệu này sao chép chính xác 100% Design Pattern, quy chuẩn và luồng dữ liệu của dự án gốc. KHÔNG tối ưu, KHÔNG thêm pattern bên ngoài.

---

## 1. TỔNG QUAN HỆ THỐNG (SYSTEM OVERVIEW)

### 1.1. Technology Stack (Chính xác từ `package.json`)

| Thành phần | Công nghệ | Phiên bản |
|---|---|---|
| **Runtime** | Node.js | (theo máy host) |
| **Framework** | Express.js | ~4.16.1 |
| **Database** | MongoDB (qua Mongoose ODM) | mongoose ^9.2.4 |
| **View Engine** | EJS | ~2.6.1 (cấu hình nhưng thực tế dùng REST API) |
| **Authentication** | jsonwebtoken (JWT) | ^9.0.3 |
| **Password Hashing** | bcrypt | ^6.0.0 |
| **Validation** | express-validator | ^7.3.1 |
| **File Upload** | multer | ^2.1.1 |
| **Email** | nodemailer | ^8.0.2 |
| **Excel Processing** | exceljs | ^4.4.0 |
| **URL Slug** | slugify | ^1.6.6 |
| **HTTP Logging** | morgan | ~1.9.1 |
| **Cookie Parsing** | cookie-parser | ~1.4.4 |
| **HTTP Errors** | http-errors | ~1.6.3 |
| **Dev Runner** | nodemon | ^3.1.11 |

### 1.2. Mô hình kiến trúc (Trích xuất từ thực tế code)

**Mô hình: Pseudo-Layered Architecture (2.5 lớp)**

Dự án gốc **KHÔNG** sử dụng Clean Architecture hay bất kỳ mô hình chuẩn mực nào hoàn chỉnh. Kiến trúc thực tế là:

```
┌─────────────────────────────────────────────────────┐
│                  app.js (Entry Point)                │
│        Mount routes, middleware, DB connection       │
├─────────────────────────────────────────────────────┤
│                                                     │
│  routes/          →  Chứa TOÀN BỘ business logic    │
│  (Route Layer)       trong callback của router      │
│                      Trực tiếp gọi Model/Schema     │
│                      Trực tiếp trả res.send()       │
│                                                     │
├─────────────────────────────────────────────────────┤
│                                                     │
│  controllers/     →  CHỈ CÓ 1 FILE: users.js        │
│  (Thin Controller)   Chỉ wrap các hàm findOne/save  │
│                      KHÔNG phải tất cả module đều   │
│                      có controller                   │
│                                                     │
├─────────────────────────────────────────────────────┤
│                                                     │
│  schemas/         →  Mongoose Schema & Model         │
│  (Data Layer)        Có chứa pre-hook middleware     │
│                      (VD: hash password trong schema)│
│                                                     │
├─────────────────────────────────────────────────────┤
│                                                     │
│  utils/           →  Middleware & Handler tái sử dụng│
│  (Utility Layer)     authHandler, validator,         │
│                      uploadHandler, mailHandler,     │
│                      idHandler                       │
│                                                     │
└─────────────────────────────────────────────────────┘
```

> [!IMPORTANT]
> **ĐẶC ĐIỂM CỐT LÕI**: Business logic được viết **TRỰC TIẾP** trong `routes/*.js` (callback của `router.get/post/put/delete`). Thư mục `controllers/` chỉ có duy nhất `users.js` và chỉ chứa các hàm truy vấn DB đơn giản. Các module khác (products, categories, carts, roles, messages) **KHÔNG CÓ controller** – logic nằm hoàn toàn trong route.

### 1.3. Luồng xử lý Request (Clone 100%)

```
Client Request
    │
    ▼
app.js (middleware chain: morgan → json → urlencoded → cookieParser → static)
    │
    ▼
routes/xxx.js
    │
    ├── [Nếu cần auth] → utils/authHandler.js → checkLogin → checkRole
    ├── [Nếu cần validate] → utils/validator.js → XXXValidator → validatedResult
    ├── [Nếu cần upload] → utils/uploadHandler.js → uploadImage/uploadExcel
    │
    ▼
Trực tiếp gọi schemas/xxx.js (Mongoose Model)
    │  hoặc
    ├── controllers/users.js (CHỈ cho module users)
    │
    ▼
res.send(data)  hoặc  res.status(404).send({message: "..."})
```

---

## 2. CẤU TRÚC VÀ TỔ CHỨC (STRUCTURE & ORGANIZATION)

### 2.1. Cây thư mục chi tiết

```
project-root/
│
├── bin/
│   └── www                          # Entry point HTTP server (port 3000)
│
├── controllers/
│   └── users.js                     # CHỈ CÓ 1 controller - wrap hàm CRUD cho User
│
├── routes/
│   ├── index.js                     # Route gốc "/" - render trang chủ (EJS)
│   ├── auth.js                      # Xử lý: register, login, logout, changepassword, forgotpassword, resetpassword
│   ├── users.js                     # CRUD Users (có validator, có checkLogin/checkRole)
│   ├── products.js                  # CRUD Products (có transaction cho POST)
│   ├── categories.js                # CRUD Categories (dùng slugify)
│   ├── carts.js                     # Quản lý giỏ hàng: get, add, remove
│   ├── roles.js                     # CRUD Roles
│   ├── messages.js                  # Nhắn tin: gửi, lấy lịch sử, lấy danh sách hội thoại
│   ├── upload.js                    # Upload file: single, multiple, excel import
│   └── inventories.js               # [FILE RỖNG - chưa implement]
│
├── schemas/
│   ├── users.js                     # Schema User + pre-save hook hash password
│   ├── products.js                  # Schema Product
│   ├── categories.js                # Schema Category
│   ├── carts.js                     # Schema Cart (nested itemCartSchema)
│   ├── inventories.js               # Schema Inventory
│   ├── roles.js                     # Schema Role
│   ├── messages.js                  # Schema Message (nested messageContentSchema)
│   ├── reservations.js              # Schema Reservation (nested itemReservationSchema)
│   └── payments.js                  # [CHỈ CÓ COMMENT - chưa implement]
│
├── utils/
│   ├── authHandler.js               # Middleware: checkLogin (JWT), checkRole (RBAC)
│   ├── validator.js                 # Middleware: express-validator rules + validatedResult
│   ├── uploadHandler.js             # Config multer: uploadImage, uploadExcel
│   ├── mailHandler.js               # Nodemailer: sendMail (Mailtrap SMTP)
│   ├── idHandler.js                 # Helper: GenID, getItemById (legacy, dùng cho data cứng)
│   ├── data.js                      # Dữ liệu tĩnh (mock data categories + products)
│   ├── constants.js                 # [FILE RỖNG - placeholder]
│   └── message.js                   # [FILE RỖNG - placeholder]
│
├── uploads/                         # Thư mục lưu file upload (multer destination)
│
├── app.js                           # Cấu hình Express app, mount routes, kết nối MongoDB
├── package.json                     # Dependencies & scripts
├── .gitignore                       # Ignore rules
└── README.md                        # (21 bytes - gần rỗng)
```

### 2.2. Quy tắc đặt tên file (Naming Convention - Trích xuất 100%)

| Loại file | Convention | Ví dụ |
|---|---|---|
| Routes | **Danh từ số nhiều, lowercase** | `users.js`, `products.js`, `categories.js`, `carts.js` |
| Schemas | **Danh từ số nhiều, lowercase** | `users.js`, `products.js`, `inventories.js` |
| Controllers | **Danh từ số nhiều, lowercase** | `users.js` |
| Utils/Handlers | **camelCase + Hậu tố `Handler`** | `authHandler.js`, `uploadHandler.js`, `mailHandler.js`, `idHandler.js` |
| Utils/Validator | **camelCase, không hậu tố** | `validator.js` |
| Utils/Data | **camelCase, không hậu tố** | `data.js`, `constants.js`, `message.js` |

> [!NOTE]
> Tên file route và schema **TRÙNG TÊN NHAU** (VD: `routes/users.js` và `schemas/users.js`). Phân biệt bằng đường dẫn thư mục.

---

## 3. CẤU HÌNH VÀ MÔI TRƯỜNG (CONFIG & ENVIRONMENT)

### 3.1. Biến môi trường

> [!WARNING]
> Dự án gốc **KHÔNG SỬ DỤNG FILE `.env`**. Tất cả giá trị cấu hình được **HARD-CODE trực tiếp** trong source code.

| Giá trị cấu hình | Vị trí hard-code | Giá trị gốc |
|---|---|---|
| Port | `bin/www` dòng 15 | `process.env.PORT \|\| '3000'` |
| MongoDB URI | `app.js` dòng 32 | `'mongodb://localhost:27017/NNPTUD-C5'` |
| JWT Secret | `routes/auth.js` dòng 50, `utils/authHandler.js` dòng 16 | `'secret'` |
| JWT Expiry | `routes/auth.js` dòng 51 | `'1h'` |
| Cookie Name | `routes/auth.js` dòng 53 | `'TOKEN_LOGIN'` |
| Cookie MaxAge | `routes/auth.js` dòng 54 | `24 * 3600 * 1000` (24h) |
| SMTP Host | `utils/mailHandler.js` dòng 5 | `'sandbox.smtp.mailtrap.io'` |
| SMTP Port | `utils/mailHandler.js` dòng 6 | `25` |
| SMTP User | `utils/mailHandler.js` dòng 9 | `''` (trống) |
| SMTP Pass | `utils/mailHandler.js` dòng 10 | `''` (trống) |
| Mail From | `utils/mailHandler.js` dòng 16 | `'hehehe@gmail.com'` |
| Upload Destination | `utils/uploadHandler.js` dòng 7 | `'uploads/'` |
| Upload Max Size | `utils/uploadHandler.js` dòng 32 | `5 * 1024 * 1024` (5MB) |
| Default Role ID (Register) | `routes/auth.js` dòng 19 | `'69b2763ce64fe93ca6985b56'` (ObjectId hard-code) |
| Lock Time Duration | `routes/auth.js` dòng 63 | `60 * 60 * 1000` (1 giờ) |
| Forgot Password Token Exp | `routes/auth.js` dòng 107 | `10 * 60 * 1000` (10 phút) |
| Reset Password URL base | `routes/auth.js` dòng 109 | `'http://localhost:3000/api/v1/auth/resetpassword/'` |

### 3.2. Cấu hình kết nối Database (Clone 100% từ `app.js`)

```javascript
// ĐÂY LÀ CÁCH CHÍNH XÁC DỰ ÁN GỐC KẾT NỐI DB
// KHÔNG dùng async/await, KHÔNG dùng .then()
// Gọi trực tiếp mongoose.connect rồi bắt event
let mongoose = require('mongoose')

mongoose.connect('mongodb://localhost:27017/NNPTUD-C5');
mongoose.connection.on('connected', function () {
  console.log("connected");
})
mongoose.connection.on('disconnecting', function () {
  console.log("disconnected");
})
```

### 3.3. Middleware Chain (Chính xác thứ tự từ `app.js`)

```javascript
// THỨ TỰ MIDDLEWARE CHÍNH XÁC NHƯ DỰ ÁN GỐC
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));                                    // 1. Morgan logger
app.use(express.json());                                  // 2. JSON body parser
app.use(express.urlencoded({ extended: false }));          // 3. URL-encoded parser
app.use(cookieParser());                                   // 4. Cookie parser
app.use(express.static(path.join(__dirname, 'public')));   // 5. Static files

// Mount routes (thứ tự chính xác)
app.use('/', indexRouter);
app.use('/api/v1/users', usersRouter);
app.use('/api/v1/messages', require('./routes/messages'));
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/carts', require('./routes/carts'));
app.use('/api/v1/products', require('./routes/products'));
app.use('/api/v1/categories', require('./routes/categories'));
app.use('/api/v1/roles', require('./routes/roles'));
app.use('/api/v1/upload', require('./routes/upload'));

// 404 handler
app.use(function (req, res, next) {
  next(createError(404));
});

// Error handler
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.send(err.message);       // ← GỐC dùng res.send KHÔNG dùng res.render
});
```

> [!NOTE]
> **ĐẶC ĐIỂM**: Error handler gốc dùng `res.send(err.message)` thay vì render view. Một số route được `require()` inline khi mount, một số được khai báo biến riêng (`indexRouter`, `usersRouter`). Cách import **KHÔNG NHẤT QUÁN** - giữ nguyên.

### 3.4. Custom Middleware trong dự án gốc

#### 3.4.1. `checkLogin` (Authentication Middleware)
```javascript
// utils/authHandler.js
checkLogin: async function (req, res, next) {
    try {
        let token;
        if (req.cookies.TOKEN_LOGIN) {
            token = req.cookies.TOKEN_LOGIN;           // Ưu tiên cookie
        } else {
            token = req.headers.authorization;
            if (!token || !token.startsWith('Bearer')) {
                res.status(404).send("ban chua dang nhap")  // ← status 404, KHÔNG 401
            }
            token = token.split(" ")[1];
        }
        let result = jwt.verify(token, "secret");      // ← Secret hard-code
        if (result.exp * 1000 > Date.now()) {
            let user = await userController.FindUserById(result.id);
            if (user) {
                req.user = user                         // ← Gắn user vào req
                next();
            } else {
                res.status(404).send("ban chua dang nhap")
            }
        } else {
            res.status(404).send("ban chua dang nhap")
        }
    } catch (error) {
        res.status(404).send("ban chua dang nhap")
    }
}
```

#### 3.4.2. `checkRole` (Authorization Middleware - Higher-Order Function)
```javascript
// utils/authHandler.js
checkRole: function (...requiredRole) {
    return function (req, res, next) {
        let currentRole = req.user.role.name;
        if (requiredRole.includes(currentRole)) {
            next();
        } else {
            res.status(403).send("ban khong co quyen")
        }
    }
}
// Cách gọi: checkRole("ADMIN", "MODERATOR")
```

#### 3.4.3. `validatedResult` (Validation Result Handler)
```javascript
// utils/validator.js
validatedResult: function (req, res, next) {
    let result = validationResult(req);
    if (result.errors.length > 0) {
        res.status(404).send(result.errors.map(      // ← status 404, KHÔNG 422
            function (e) {
                return {
                    [e.path]: e.msg
                }
            }
        ))
    } else {
        next()
    }
}
```

---

## 4. TIÊU CHUẨN LẬP TRÌNH (CODING STANDARDS - CLONE 100%)

### 4.1. Naming Convention (Trích xuất chính xác)

#### Biến & Require
```javascript
// Dùng XEN KẼ `var` và `let` (KHÔNG nhất quán - GIỐNG Y GỐC)
var express = require('express');       // ← var cho express
var router = express.Router();          // ← var cho router
let slugify = require('slugify');       // ← let cho thư viện khác
let categoryModel = require('../schemas/categories')  // ← let cho model

// Biến cục bộ: luôn dùng `let`
let id = req.params.id;
let { username, password, email } = req.body;  // ← Destructuring
```

#### Tên biến Model
```javascript
// Convention: camelCase + hậu tố "Model" hoặc "Schema"
let userModel = require('../schemas/users')
let cartModel = require('../schemas/carts')
let productModel = require('../schemas/products')
let categoryModel = require('../schemas/categories')
let inventoryModel = require('../schemas/inventories')
let roleModel = require('../schemas/roles')

// NGOẠI LỆ trong messages.js: dùng hậu tố "Schema"
let userSchema = require('../schemas/users')
let messageSchema = require('../schemas/messages')
```

#### Tên hàm Controller
```javascript
// Convention: PascalCase (Viết hoa chữ đầu mỗi từ)
CreateAnUser: async function(...)
FindUserByUsername: async function(...)
FindUserByEmail: async function(...)
FindUserByToken: async function(...)
FindUserById: async function(...)
```

#### Tên Schema field
```javascript
// Convention: camelCase
username, password, email, fullName, avatarUrl, loginCount
lockTime, isDeleted, forgotPasswordToken, forgotPasswordTokenExp

// NGOẠI LỆ: PascalCase trong reservations.js
ExpiredIn, Amount   // ← KHÔNG nhất quán - GIỐNG Y GỐC
```

#### Tên Mongoose Model (đăng ký)
```javascript
// Convention: lowercase, số ít
mongoose.model("user", userSchema)
mongoose.model("role", roleSchema)
mongoose.model('product', productSchema)
mongoose.model('category', categorySchema)
mongoose.model('cart', cartSchema)
mongoose.model('inventory', inventorySchema)
mongoose.model('message', messageSchema)
mongoose.model('revervation', reservationSchema)  // ← LỖI CHÍNH TẢ - GIỐNG Y GỐC
```

#### Export Model
```javascript
// CÓ 2 CÁCH EXPORT (KHÔNG nhất quán - GIỐNG Y GỐC):
// Cách 1: `new mongoose.model(...)` (có `new` - thừa nhưng vẫn hoạt động)
module.exports = new mongoose.model('product', productSchema)
module.exports = new mongoose.model('category', categorySchema)
module.exports = new mongoose.model('cart', cartSchema)
module.exports = new mongoose.model('message', messageSchema)
module.exports = new mongoose.model('revervation', reservationSchema)

// Cách 2: `mongoose.model(...)` (KHÔNG có `new`)
module.exports = mongoose.model("user", userSchema)
module.exports = mongoose.model("role", roleSchema)
module.exports = mongoose.model('inventory', inventorySchema)
```

### 4.2. Response Format (Trích xuất chính xác)

#### Success Response
```javascript
// KHÔNG CÓ response wrapper thống nhất
// Trả thẳng data object/array từ Mongoose

// Trả 1 object:
res.send(result)
res.send(newCate)
res.send(newUser)
res.send(token)          // ← Login trả string token thẳng

// Trả mảng:
res.send(data)
res.send(roles)
res.send(result)         // ← Khi result là array

// Trả string message:
res.send("logout thanh cong")
res.send("doi pass thanh cong")
res.send("check mail de cap nhat passs")
res.send("cap nhat thanh cong")
```

#### Error Response
```javascript
// CÓ 2 FORMAT ERROR (KHÔNG nhất quán - GIỐNG Y GỐC):

// Format 1: Object có key "message"
res.status(404).send({ message: "ID NOT FOUND" })
res.status(404).send({ message: "id not found" })           // ← Casing khác nhau
res.status(404).send({ message: "product khong ton tai" })
res.status(404).send({ message: "thong tin dang nhap khong dung" })
res.status(404).send({ message: err.message })
res.status(400).send({ message: err.message })
res.status(403).send("ban khong co quyen")                   // ← Format 2

// Format 2: String message thẳng
res.status(404).send("ban chua dang nhap")
res.status(404).send("old password khong dung")
res.status(404).send("token loi")
res.status(404).send("ma het han")
res.status(404).send(error.message)                          // ← String error.message thẳng
```

> [!WARNING]
> **ĐẶC ĐIỂM QUAN TRỌNG**: Dự án gốc dùng `status(404)` cho hầu hết mọi lỗi (kể cả authentication, validation). KHÔNG phân biệt 401/403/422. Chỉ có `checkRole` dùng 403 và một số chỗ trong `roles.js`, `users.js` dùng 400.

### 4.3. Dependency Injection / Khởi tạo Class

**Dự án gốc KHÔNG dùng Dependency Injection.** Cách khởi tạo:

```javascript
// Pattern 1: require trực tiếp ở đầu file
let userController = require('../controllers/users')
let categoryModel = require('../schemas/categories')
const { checkLogin, checkRole } = require("../utils/authHandler")
let { RegisterValidator, validatedResult } = require('../utils/validator')

// Pattern 2: require inline khi mount route (trong app.js)
app.use('/api/v1/messages', require('./routes/messages'))

// Pattern 3: Khởi tạo Model instance bằng `new`
let newCate = new categoryModel({ name: req.body.name, ... })
let newUser = new userModel({ username: username, ... })

// Pattern 4: Export module dạng object literal
module.exports = {
    FunctionName: async function (...) { ... },
    AnotherFunction: function (...) { ... }
}

// Pattern 5: Export router
module.exports = router;
```

### 4.4. Async/Await Pattern (Clone 100%)

```javascript
// TẤT CẢ route handler dùng `async function` (KHÔNG dùng arrow function)
router.get('/', async function (req, res, next) { ... })
router.post('/', async function (req, res, next) { ... })

// NGOẠI LỆ: route đồng bộ dùng `function` thường
router.post("/logout", checkLogin, function (req, res, next) { ... })
router.get('/me', checkLogin, function (req, res, next) { ... })
```

### 4.5. Transaction Pattern (Clone 100%)

```javascript
// Cách dùng MongoDB Transaction chính xác như gốc:
let session = await mongoose.startSession();
session.startTransaction()
try {
    // ... operations với { session }
    await xxx.save({ session })
    await session.commitTransaction()
    session.endSession()                // ← Không có await ở một số chỗ
    res.send(result)
} catch (error) {
    await session.abortTransaction()
    session.endSession()
    res.status(404).send(error.message)  // ← trả string lỗi thẳng
}
```

### 4.6. Soft Delete Pattern (Clone 100%)

```javascript
// Pattern DELETE dùng soft-delete (isDeleted flag)
// CÓ 2 CÁCH (GIỐNG Y GỐC):

// Cách 1: findOne → set isDeleted → save (categories.js, products.js)
router.delete('/:id', async function (req, res) {
    try {
        let id = req.params.id;
        let result = await xxxModel.findOne({
            isDeleted: false,
            _id: id
        });
        if (result) {
            result.isDeleted = true
            await result.save();
            res.send(result)
        } else {
            res.status(404).send({ message: "ID NOT FOUND" })
        }
    } catch (error) {
        res.status(404).send({ message: error.message })
    }
})

// Cách 2: findByIdAndUpdate trực tiếp (roles.js, users.js)
router.delete("/:id", async function (req, res, next) {
    try {
        let id = req.params.id;
        let updatedItem = await xxxModel.findByIdAndUpdate(
            id,
            { isDeleted: true },
            { new: true }
        );
        if (!updatedItem) {
            return res.status(404).send({ message: "id not found" });
        }
        res.send(updatedItem);
    } catch (err) {
        res.status(400).send({ message: err.message });
    }
});
```

---

## 5. BỘ KHUÔN MẪU CODE (STRICT BOILERPLATE TEMPLATES)

### 5.1. Schema Boilerplate (Clone từ `schemas/categories.js`)

```javascript
// File: schemas/{tên_module_số_nhiều}.js
let mongoose = require('mongoose');
let {tenModule}Schema = mongoose.Schema({
    name: {
        type: String,
        unique: [true, "name khong duoc trung"],
        required: true
    },
    slug: {
        type: String
    },
    image: {
        type: String,
        default: 'https://placeimg.com/640/480/tech'
    },
    isDeleted: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
})
module.exports = new mongoose.model('{tenModel_so_it}', {tenModule}Schema)
```

### 5.2. Schema có Nested Sub-document (Clone từ `schemas/carts.js`)

```javascript
// File: schemas/{tên_module_số_nhiều}.js
let mongoose = require('mongoose')
let item{TenModule}Schema = mongoose.Schema({
    product: {
        type: mongoose.Types.ObjectId,
        ref: 'product'
    },
    quantity: {
        type: Number,
        min: 1
    }
}, {
    _id: false
})
let {tenModule}Schema = mongoose.Schema({
    user: {
        type: mongoose.Types.ObjectId,
        ref: 'user',
        required: true,
        unique: true
    },
    items: {
        type: [item{TenModule}Schema],
        default: []
    }
})
module.exports = new mongoose.model('{tenModel_so_it}', {tenModule}Schema);
```

### 5.3. Schema có Pre-hook (Clone từ `schemas/users.js`)

```javascript
// File: schemas/{tên_module_số_nhiều}.js
const mongoose = require("mongoose");
let bcrypt = require('bcrypt')
const {tenModule}Schema = new mongoose.Schema(
  {
    // ... fields
    isDeleted: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true
  }
);

{tenModule}Schema.pre('save', function () {
  if (this.isModified("password")) {
    let salt = bcrypt.genSaltSync(10);
    this.password = bcrypt.hashSync(this.password, salt);
  }
})
{tenModule}Schema.pre('findOneAndUpdate', function () {
  let salt = bcrypt.genSaltSync(10);
  if (this._update.password) {
    this._update.password = bcrypt.hashSync(this._update.password, salt);
  }
})
module.exports = mongoose.model("{tenModel_so_it}", {tenModule}Schema);
```

### 5.4. Controller Boilerplate (Clone từ `controllers/users.js`)

```javascript
// File: controllers/{tên_module_số_nhiều}.js
// LƯU Ý: CHỈ tạo controller khi module cần tái sử dụng các hàm truy vấn ở nhiều nơi
let {tenModule}Model = require('../schemas/{tên_module_số_nhiều}')
module.exports = {
    CreateA{TenModule}: async function (field1, field2, ..., session) {
        let newItem = new {tenModule}Model({
            field1: field1,
            field2: field2
        });
        await newItem.save({ session });
        return newItem;
    },
    Find{TenModule}ByField: async function (field) {
        return await {tenModule}Model.findOne({
            field: field,
            isDeleted: false
        })
    },
    Find{TenModule}ById: async function (id) {
        try {
            return await {tenModule}Model.findOne({
                _id: id,
                isDeleted: false
            }).populate('relatedField')
        } catch (error) {
            return false
        }
    }
}
```

### 5.5. Route CRUD Boilerplate Hoàn Chỉnh (Clone từ `routes/categories.js` + `routes/roles.js`)

```javascript
// File: routes/{tên_module_số_nhiều}.js
var express = require('express');
var router = express.Router();
let slugify = require('slugify');
let {tenModule}Model = require('../schemas/{tên_module_số_nhiều}')

// ═══════════════════════════════════════
// GET ALL
// ═══════════════════════════════════════
router.get('/', async function (req, res, next) {
  let data = await {tenModule}Model.find({
    isDeleted: false
  });
  res.send(data);
});

// ═══════════════════════════════════════
// GET BY ID
// ═══════════════════════════════════════
router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await {tenModule}Model.find({
      isDeleted: false,
      _id: id
    });
    if (result.length) {
      res.send(result[0])
    } else {
      res.status(404).send({
        message: "ID NOT FOUND"
      })
    }
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
});

// ═══════════════════════════════════════
// CREATE
// ═══════════════════════════════════════
router.post('/', async function (req, res) {
  let newItem = new {tenModule}Model({
    name: req.body.name,
    slug: slugify(req.body.name, {
      replacement: '-',
      remove: undefined,
      lower: true,
      strict: true
    }),
    // ... các field khác từ req.body
  })
  await newItem.save()
  res.send(newItem)
})

// ═══════════════════════════════════════
// UPDATE
// ═══════════════════════════════════════
router.put('/:id', async function (req, res) {
  try {
    let id = req.params.id;
    let result = await {tenModule}Model.findByIdAndUpdate(
      id, req.body, {
      new: true
    })
    res.send(result)
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
})

// ═══════════════════════════════════════
// DELETE (Soft Delete)
// ═══════════════════════════════════════
router.delete('/:id', async function (req, res) {
  try {
    let id = req.params.id;
    let result = await {tenModule}Model.findOne({
      isDeleted: false,
      _id: id
    });
    if (result) {
      result.isDeleted = true
      await result.save();
      res.send(result)
    } else {
      res.status(404).send({
        message: "ID NOT FOUND"
      })
    }
  } catch (error) {
    res.status(404).send({
      message: error.message
    })
  }
})

module.exports = router;
```

### 5.6. Route có Auth + Validator (Clone từ `routes/users.js`)

```javascript
// File: routes/{tên_module_số_nhiều}.js
var express = require("express");
var router = express.Router();
let { validatedResult, Create{TenModule}Validator, Modify{TenModule}Validator } = require("../utils/validator")
let {tenModule}Model = require("../schemas/{tên_module_số_nhiều}");
const { checkLogin, checkRole } = require("../utils/authHandler");

// GET ALL (có auth + role check)
router.get("/", checkLogin, checkRole("ADMIN", "MODERATOR"), async function (req, res, next) {
  let items = await {tenModule}Model
    .find({ isDeleted: false })
  res.send(items);
});

// GET BY ID
router.get("/:id", async function (req, res, next) {
  try {
    let result = await {tenModule}Model
      .find({ _id: req.params.id, isDeleted: false })
    if (result.length > 0) {
      res.send(result);
    }
    else {
      res.status(404).send({ message: "id not found" });
    }
  } catch (error) {
    res.status(404).send({ message: "id not found" });
  }
});

// CREATE (có validator)
router.post("/", Create{TenModule}Validator, validatedResult, async function (req, res, next) {
  try {
    // ... tạo mới
    res.send(newItem);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// UPDATE (có validator)
router.put("/:id", Modify{TenModule}Validator, validatedResult, async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await {tenModule}Model.findByIdAndUpdate(id, req.body, { new: true });
    if (!updatedItem) return res.status(404).send({ message: "id not found" });
    res.send(updatedItem);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

// DELETE (soft delete)
router.delete("/:id", async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await {tenModule}Model.findByIdAndUpdate(
      id,
      { isDeleted: true },
      { new: true }
    );
    if (!updatedItem) {
      return res.status(404).send({ message: "id not found" });
    }
    res.send(updatedItem);
  } catch (err) {
    res.status(400).send({ message: err.message });
  }
});

module.exports = router;
```

### 5.7. Route có Transaction (Clone từ `routes/products.js`)

```javascript
// CREATE với Transaction (khi cần tạo nhiều document liên quan)
router.post('/', async function (req, res) {
    let session = await mongoose.startSession();
    session.startTransaction()
    try {
        let newItem = new {tenModule}Model({
            // ... fields
        })
        await newItem.save({ session })
        let relatedItem = new relatedModel({
            {tenModule}: newItem._id,
            // ... fields
        })
        await relatedItem.save({ session })
        await relatedItem.populate('{tenModule}')
        await session.commitTransaction();
        await session.endSession()
        res.send(relatedItem)
    } catch (error) {
        await session.abortTransaction();
        await session.endSession()
        res.status(404).send(error.message)
    }
})
```

### 5.8. Validator Boilerplate (Clone từ `utils/validator.js`)

```javascript
// File: utils/validator.js
let { body, validationResult } = require('express-validator')
module.exports = {
    validatedResult: function (req, res, next) {
        let result = validationResult(req);
        if (result.errors.length > 0) {
            res.status(404).send(result.errors.map(
                function (e) {
                    return {
                        [e.path]: e.msg
                    }
                }
            ))
        } else {
            next()
        }
    },
    Create{TenModule}Validator: [
        body("fieldName").notEmpty().withMessage("field khong duoc de trong")
            .bail().isEmail().withMessage("field sai dinh dang"),
        body("password").notEmpty().withMessage("password khong duoc de trong")
            .bail().isStrongPassword({
                minLength: 8,
                minLowercase: 1,
                minNumbers: 1,
                minSymbols: 1,
                minUppercase: 1
            }).withMessage("password dai it nhat 8 ki tu..."),
    ],
    Modify{TenModule}Validator: [
        body("fieldNotAllowed").isEmpty().withMessage("field khong duoc thay doi"),
        body("optionalField").optional().isStrongPassword({...}).withMessage("..."),
    ]
}
```

### 5.9. Auth Route Boilerplate (Clone từ `routes/auth.js`)

```javascript
// File: routes/auth.js
let express = require('express')
let router = express.Router()
let {tenModule}Controller = require('../controllers/{tên_module}')
let { RegisterValidator, validatedResult, ChangePasswordValidator } = require('../utils/validator')
let bcrypt = require('bcrypt')
let jwt = require('jsonwebtoken')
const { checkLogin } = require('../utils/authHandler')
let crypto = require('crypto')
let { sendMail } = require('../utils/mailHandler')
let mongoose = require('mongoose')

// REGISTER (có validator + transaction)
router.post('/register', RegisterValidator, validatedResult, async function (req, res, next) {
    let session = await mongoose.startSession();
    session.startTransaction()
    try {
        let { username, password, email } = req.body;
        // ... tạo user + tạo cart liên quan
        await session.commitTransaction()
        session.endSession()
        res.send(result)
    } catch (error) {
        await session.abortTransaction()
        session.endSession()
        res.status(404).send(error.message)
    }
})

// LOGIN (JWT + Cookie + Account Lock)
router.post('/login', async function (req, res, next) {
    let { username, password } = req.body;
    let user = await {tenModule}Controller.FindUserByUsername(username);
    if (!user) {
        res.status(404).send({ message: "thong tin dang nhap khong dung" })
        return;
    }
    if (!user.lockTime || user.lockTime < Date.now()) {
        if (bcrypt.compareSync(password, user.password)) {
            user.loginCount = 0;
            await user.save();
            let token = jwt.sign({ id: user._id }, 'secret', { expiresIn: '1h' })
            res.cookie("TOKEN_LOGIN", token, {
                maxAge: 24 * 3600 * 1000,
                httpOnly: true,
                secure: false
            })
            res.send(token)
        } else {
            user.loginCount++;
            if (user.loginCount == 3) {
                user.loginCount = 0;
                user.lockTime = new Date(Date.now() + 60 * 60 * 1000)
            }
            await user.save();
            res.status(404).send({ message: "thong tin dang nhap khong dung" })
        }
    } else {
        res.status(404).send({ message: "user dang bi ban" })
    }
})

// LOGOUT
router.post("/logout", checkLogin, function (req, res, next) {
    res.cookie("TOKEN_LOGIN", null, { maxAge: 0, httpOnly: true, secure: false })
    res.send("logout thanh cong")
})

// CHANGE PASSWORD
router.post('/changepassword', checkLogin, ChangePasswordValidator, async function (req, res, next) {
    let { oldpassword, newpassword } = req.body;
    if (bcrypt.compareSync(oldpassword, req.user.password)) {
        req.user.password = newpassword;
        await req.user.save();
        res.send("doi pass thanh cong")
    } else {
        res.status(404).send("old password khong dung")
    }
})

// GET ME
router.get('/me', checkLogin, function (req, res, next) {
    res.send(req.user)
})

// FORGOT PASSWORD
router.post('/forgotpassword', async function (req, res, next) {
    let email = req.body.email;
    let user = await {tenModule}Controller.FindUserByEmail(email);
    if (user) {
        user.forgotPasswordToken = crypto.randomBytes(32).toString('hex');
        user.forgotPasswordTokenExp = Date.now() + 10 * 60 * 1000;
        await user.save();
        let url = "http://localhost:3000/api/v1/auth/resetpassword/" + user.forgotPasswordToken
        sendMail(user.email, url);
    }
    res.send("check mail de cap nhat passs");
})

// RESET PASSWORD
router.post('/resetpassword/:token', async function (req, res, next) {
    let token = req.params.token;
    let user = await {tenModule}Controller.FindUserByToken(token);
    if (!user) {
        res.status(404).send("token loi")
        return;
    }
    if (user.forgotPasswordTokenExp > Date.now()) {
        user.password = req.body.password;
        user.forgotPasswordToken = null;
        user.forgotPasswordTokenExp = null;
        await user.save()
        res.send("cap nhat thanh cong")
    } else {
        res.status(404).send("ma het han")
    }
})

module.exports = router;
```

### 5.10. Upload Handler Boilerplate (Clone từ `utils/uploadHandler.js`)

```javascript
// File: utils/uploadHandler.js
let multer = require('multer')
let path = require('path')

let storageSetting = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "uploads/")
    },
    filename: function (req, file, cb) {
        let ext = path.extname(file.originalname)
        let namefile = Date.now() + "-" + Math.round(Math.random() * 2E9) + ext;
        cb(null, namefile)
    },
})
let filterImage = function (req, file, cb) {
    if (file.mimetype.startsWith('image')) {
        cb(null, true)
    } else {
        cb(new Error("file sai dinh dang"))
    }
}
let filterExcel = function (req, file, cb) {
    if (file.mimetype.includes('spreadsheetml')) {
        cb(null, true)
    } else {
        cb(new Error("file sai dinh dang"))
    }
}
module.exports = {
    uploadImage: multer({
        storage: storageSetting,
        limits: 5 * 1024 * 1024,
        fileFilter: filterImage
    }),
    uploadExcel: multer({
        storage: storageSetting,
        limits: 5 * 1024 * 1024,
        fileFilter: filterExcel
    })
}
```

### 5.11. Mail Handler Boilerplate (Clone từ `utils/mailHandler.js`)

```javascript
// File: utils/mailHandler.js
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "sandbox.smtp.mailtrap.io",
    port: 25,
    secure: false,
    auth: {
        user: "",
        pass: "",
    },
});
module.exports = {
    sendMail: async function (to, url) {
        const info = await transporter.sendMail({
            from: 'hehehe@gmail.com',
            to: to,
            subject: "reset password URL",
            text: "click vao day de doi pass",
            html: "click vao <a href=" + url + ">day</a> de doi pass",
        });
        console.log("Message sent:", info.messageId);
    }
}
```

### 5.12. `app.js` Boilerplate (Clone 100%)

```javascript
// File: app.js
var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
let mongoose = require('mongoose')

var indexRouter = require('./routes/index');
var {tenModuleChính}Router = require('./routes/{tên_module}');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/', indexRouter);
app.use('/api/v1/{module}', {tenModule}Router);
// Inline require các route còn lại:
app.use('/api/v1/{module2}', require('./routes/{module2}'));

mongoose.connect('mongodb://localhost:27017/{TEN_DATABASE}');
mongoose.connection.on('connected', function () {
  console.log("connected");
})
mongoose.connection.on('disconnecting', function () {
  console.log("disconnected");
})

// catch 404 and forward to error handler
app.use(function (req, res, next) {
  next(createError(404));
});

// error handler
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.send(err.message);
});

module.exports = app;
```

### 5.13. `bin/www` Boilerplate (Clone 100%)

```javascript
#!/usr/bin/env node
var app = require('../app');
var debug = require('debug')('{project-name}:server');
var http = require('http');

var port = normalizePort(process.env.PORT || '3000');
app.set('port', port);

var server = http.createServer(app);
server.listen(port);
server.on('error', onError);
server.on('listening', onListening);

function normalizePort(val) {
  var port = parseInt(val, 10);
  if (isNaN(port)) { return val; }
  if (port >= 0) { return port; }
  return false;
}

function onError(error) {
  if (error.syscall !== 'listen') { throw error; }
  var bind = typeof port === 'string' ? 'Pipe ' + port : 'Port ' + port;
  switch (error.code) {
    case 'EACCES':
      console.error(bind + ' requires elevated privileges');
      process.exit(1);
      break;
    case 'EADDRINUSE':
      console.error(bind + ' is already in use');
      process.exit(1);
      break;
    default:
      throw error;
  }
}

function onListening() {
  var addr = server.address();
  var bind = typeof addr === 'string' ? 'pipe ' + addr : 'port ' + addr.port;
  debug('Listening on ' + bind);
}
```

---

## 6. LỘ TRÌNH TRIỂN KHAI (IMPLEMENTATION ROADMAP)

### Bước 1: Khởi tạo Project & Infrastructure (Ngày 1)

```
□ Khởi tạo Express app bằng express-generator hoặc manual
□ Cài đặt đúng dependencies theo package.json (đúng version)
□ Tạo cấu trúc thư mục: bin/, controllers/, routes/, schemas/, utils/, uploads/
□ Copy nguyên bản bin/www
□ Thiết lập app.js với middleware chain ĐÚNG THỨ TỰ
□ Cấu hình kết nối MongoDB (hard-code connection string)
□ Tạo file routes/index.js (trang chủ)
□ Test khởi động server: npm start → http://localhost:3000
```

### Bước 2: Xây dựng Utility Layer & Auth System (Ngày 2)

```
□ Tạo utils/uploadHandler.js (multer config cho image + excel)
□ Tạo utils/mailHandler.js (nodemailer + Mailtrap)
□ Tạo utils/idHandler.js (legacy helper)
□ Tạo utils/validator.js (express-validator rules + validatedResult)
□ Tạo utils/data.js (mock data)
□ Tạo utils/constants.js (placeholder rỗng)
□ Tạo utils/message.js (placeholder rỗng)
□ Tạo schemas/roles.js → routes/roles.js (CRUD đầy đủ)
□ Tạo schemas/users.js (có pre-hook hash password)
□ Tạo controllers/users.js (5 hàm: Create, FindByUsername, FindByEmail, FindByToken, FindById)
□ Tạo utils/authHandler.js (checkLogin + checkRole)
□ Tạo routes/auth.js (register, login, logout, changepassword, me, forgotpassword, resetpassword)
□ Tạo routes/users.js (CRUD có validator + auth)
□ Mount tất cả routes vào app.js
□ Test toàn bộ auth flow bằng Postman
```

### Bước 3: Xây dựng Core Business Modules (Ngày 3)

```
□ Tạo schemas/categories.js → routes/categories.js (CRUD + slugify)
□ Tạo schemas/products.js → routes/products.js (CRUD + transaction + query filter)
□ Tạo schemas/inventories.js (liên kết với products)
□ Tạo routes/inventories.js (placeholder rỗng)
□ Tạo schemas/carts.js (nested itemCartSchema) → routes/carts.js (get, add, remove)
□ Tạo schemas/messages.js (nested messageContentSchema) → routes/messages.js (send, history, conversations)
□ Tạo schemas/reservations.js
□ Tạo schemas/payments.js (comment placeholder)
□ Tạo routes/upload.js (single, multiple, excel import với batch processing)
□ Mount các routes mới vào app.js đúng path prefix
□ Test CRUD cho từng module bằng Postman
```

### Bước 4: Kiểm thử & Hoàn thiện (Ngày 4)

```
□ Test end-to-end flow: Register → Login → CRUD Products → Add to Cart
□ Test upload file (image + excel import)
□ Test message system (gửi tin nhắn text + file)
□ Test account lock mechanism (login sai 3 lần)
□ Test forgot/reset password flow
□ Test role-based access (ADMIN vs USER)
□ Verify soft-delete hoạt động đúng cho tất cả modules
□ Verify transaction rollback khi có lỗi
□ Đảm bảo thư mục uploads/ tồn tại và có quyền ghi
□ Push code lên Git repository
```

---

## PHỤ LỤC: API ENDPOINTS (Chính xác từ code gốc)

| Method | Path | Auth | Mô tả |
|---|---|---|---|
| GET | `/` | ❌ | Render trang chủ (EJS) |
| POST | `/api/v1/auth/register` | ❌ | Đăng ký (validator + transaction) |
| POST | `/api/v1/auth/login` | ❌ | Đăng nhập (JWT + Cookie + Lock) |
| POST | `/api/v1/auth/logout` | ✅ | Đăng xuất (xóa cookie) |
| POST | `/api/v1/auth/changepassword` | ✅ | Đổi mật khẩu (validator) |
| GET | `/api/v1/auth/me` | ✅ | Lấy thông tin user hiện tại |
| POST | `/api/v1/auth/forgotpassword` | ❌ | Quên mật khẩu (gửi email) |
| POST | `/api/v1/auth/resetpassword/:token` | ❌ | Reset mật khẩu bằng token |
| GET | `/api/v1/users` | ✅ ADMIN/MOD | Lấy danh sách users |
| GET | `/api/v1/users/:id` | ❌ | Lấy user theo ID |
| POST | `/api/v1/users` | ❌ | Tạo user (validator) |
| PUT | `/api/v1/users/:id` | ❌ | Cập nhật user (validator) |
| DELETE | `/api/v1/users/:id` | ❌ | Xóa user (soft delete) |
| GET | `/api/v1/products` | ❌ | Lấy products (query: title, min, max) |
| GET | `/api/v1/products/:id` | ❌ | Lấy product theo ID |
| POST | `/api/v1/products` | ❌ | Tạo product (transaction + inventory) |
| PUT | `/api/v1/products/:id` | ❌ | Cập nhật product |
| DELETE | `/api/v1/products/:id` | ❌ | Xóa product (soft delete) |
| GET | `/api/v1/categories` | ❌ | Lấy danh sách categories |
| GET | `/api/v1/categories/:id` | ❌ | Lấy category theo ID |
| POST | `/api/v1/categories` | ❌ | Tạo category (slugify) |
| PUT | `/api/v1/categories/:id` | ❌ | Cập nhật category |
| DELETE | `/api/v1/categories/:id` | ❌ | Xóa category (soft delete) |
| GET | `/api/v1/roles` | ❌ | Lấy danh sách roles |
| GET | `/api/v1/roles/:id` | ❌ | Lấy role theo ID |
| POST | `/api/v1/roles` | ❌ | Tạo role |
| PUT | `/api/v1/roles/:id` | ❌ | Cập nhật role |
| DELETE | `/api/v1/roles/:id` | ❌ | Xóa role (soft delete) |
| GET | `/api/v1/carts` | ✅ | Lấy giỏ hàng user hiện tại |
| POST | `/api/v1/carts/add` | ✅ | Thêm vào giỏ (kiểm tra stock) |
| POST | `/api/v1/carts/remove` | ✅ | Bớt/xóa khỏi giỏ |
| POST | `/api/v1/messages` | ✅ | Gửi tin nhắn (text hoặc file) |
| GET | `/api/v1/messages/:userid` | ✅ | Lấy lịch sử chat với 1 user |
| GET | `/api/v1/messages` | ✅ | Lấy danh sách hội thoại |
| POST | `/api/v1/upload/one_file` | ❌ | Upload 1 file ảnh |
| POST | `/api/v1/upload/multiple_file` | ❌ | Upload nhiều file ảnh (max 5) |
| GET | `/api/v1/upload/:filename` | ❌ | Lấy file đã upload |
| POST | `/api/v1/upload/excel` | ❌ | Import sản phẩm từ Excel |

---

> **Tài liệu này được tạo tự động bằng phương pháp phân tích tĩnh (static analysis) toàn bộ source code gốc `QuanLySinhVien_2HDA`. Mọi pattern, convention, và quirk (bao gồm cả lỗi chính tả, inconsistency) đều được giữ nguyên 100% theo chỉ thị ABSOLUTE FIDELITY.**
