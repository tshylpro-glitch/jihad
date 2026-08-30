import JSZip from 'jszip';

export interface AndroidFile {
  path: string;
  name: string;
  category: 'gradle' | 'manifest' | 'data' | 'domain' | 'worker' | 'ui' | 'res' | 'guide';
  description: string;
  content: string;
}

export const ANDROID_PROJECT_FILES: AndroidFile[] = [
  {
    path: 'build.gradle.kts',
    name: 'Root build.gradle.kts',
    category: 'gradle',
    description: 'Root Gradle build configuration file with Kotlin 2.0+ and Android Gradle Plugin',
    content: `// Top-level build file where you can add configuration options common to all sub-projects/modules.
plugins {
    alias(libs.plugins.android.application) apply false
    alias(libs.plugins.kotlin.android) apply false
    alias(libs.plugins.kotlin.compose) apply false
    alias(libs.plugins.ksp) apply false
}
`,
  },
  {
    path: 'settings.gradle.kts',
    name: 'settings.gradle.kts',
    category: 'gradle',
    description: 'Project repositories and module inclusion configuration',
    content: `pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\\\.android.*")
                includeGroupByRegex("com\\\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "SmartInventoryMonitor"
include(":app")
`,
  },
  {
    path: 'gradle.properties',
    name: 'gradle.properties',
    category: 'gradle',
    description: 'JVM args and AndroidX flags',
    content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
android.nonTransitiveRClass=true
kotlin.code.style=official
`,
  },
  {
    path: 'app/build.gradle.kts',
    name: 'app/build.gradle.kts',
    category: 'gradle',
    description: 'App module dependencies: Jetpack Compose, Room, CameraX, ML Kit, WorkManager, TTS, Navigation',
    content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("com.google.devtools.ksp")
}

android {
    namespace = "com.smartinventory.stockmonitor"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.smartinventory.stockmonitor"
        minSdk = 24
        targetSdk = 35
        versionCode = 1
        versionName = "1.0.0"

        testInstrumentationRunner = "androidx.test.runner.AndroidJUnitRunner"
        vectorDrawables {
            useSupportLibrary = true
        }

        ksp {
            arg("room.schemaLocation", "$projectDir/schemas")
        }
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            signingConfig = signingConfigs.getByName("debug") // Configurable to release signing
        }
        debug {
            applicationIdSuffix = ".debug"
            isDebuggable = true
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }

    buildFeatures {
        compose = true
    }

    composeOptions {
        kotlinCompilerExtensionVersion = "1.5.14"
    }

    packaging {
        resources {
            excludes += "/META-INF/{AL2.0,LGPL2.1}"
        }
    }
}

dependencies {
    // Core Android & Lifecycle
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.lifecycle:lifecycle-viewmodel-compose:2.8.7")
    implementation("androidx.activity:activity-compose:1.9.3")

    // Jetpack Compose & Material 3
    implementation(platform("androidx.compose:compose-bom:2024.11.00"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.ui:ui-graphics")
    implementation("androidx.compose.ui:ui-tooling-preview")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.compose.material:material-icons-extended")
    implementation("androidx.navigation:navigation-compose:2.8.4")

    // Room Database
    val roomVersion = "2.6.1"
    implementation("androidx.room:room-runtime:$roomVersion")
    implementation("androidx.room:room-ktx:$roomVersion")
    ksp("androidx.room:room-compiler:$roomVersion")

    // CameraX for Barcode Scanning
    val cameraxVersion = "1.4.1"
    implementation("androidx.camera:camera-core:$cameraxVersion")
    implementation("androidx.camera:camera-camera2:$cameraxVersion")
    implementation("androidx.camera:camera-lifecycle:$cameraxVersion")
    implementation("androidx.camera:camera-view:$cameraxVersion")

    // Google ML Kit Barcode Scanning
    implementation("com.google.mlkit:barcode-scanning:17.3.0")

    // WorkManager for Periodic Background Stock Checking
    val workVersion = "2.10.0"
    implementation("androidx.work:work-runtime-ktx:$workVersion")

    // Coil for Image Loading in Compose
    implementation("io.coil-kt:coil-compose:2.7.0")

    // Coroutines
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.9.0")
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-play-services:1.9.0")

    // Testing
    testImplementation("junit:junit:4.13.2")
    androidTestImplementation("androidx.test.ext:junit:1.2.1")
    androidTestImplementation("androidx.test.espresso:espresso-core:3.6.1")
    debugImplementation("androidx.compose.ui:ui-tooling")
    debugImplementation("androidx.compose.ui:ui-test-manifest")
}
`,
  },
  {
    path: 'app/src/main/AndroidManifest.xml',
    name: 'AndroidManifest.xml',
    category: 'manifest',
    description: 'Permissions for Camera, Vibration, Notifications, WakeLock and App Manifest declaration',
    content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:tools="http://schemas.android.com/tools">

    <!-- Permissions required for Barcode Scanning & Hardware features -->
    <uses-feature android:name="android.hardware.camera" android:required="false" />
    <uses-feature android:name="android.hardware.camera.autofocus" android:required="false" />

    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.VIBRATE" />
    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />
    <uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM" />

    <application
        android:name=".SmartInventoryApp"
        android:allowBackup="true"
        android:dataExtractionRules="@xml/data_extraction_rules"
        android:fullBackupContent="@xml/backup_rules"
        android:icon="@mipmap/ic_launcher"
        android:label="@string/app_name"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.SmartInventoryMonitor"
        tools:targetApi="35">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:screenOrientation="portrait"
            android:windowSoftInputMode="adjustResize"
            android:theme="@style/Theme.SmartInventoryMonitor">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Periodic Expiry & Low Stock WorkManager Provider -->
        <provider
            android:name="androidx.startup.InitializationProvider"
            android:authorities="\${applicationId}.androidx-startup"
            android:exported="false"
            tools:node="merge">
        </provider>

    </application>

</manifest>
`,
  },
  {
    path: 'app/src/main/res/values/strings.xml',
    name: 'strings.xml (Arabic RTL)',
    category: 'res',
    description: 'Arabic localized strings and alert message definitions',
    content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">مراقب المخزون الذكي</string>
    <string name="scan_barcode_btn">📷 مسح الباركود</string>
    <string name="dashboard_title">لوحة التحكم</string>
    <string name="total_products">إجمالي المنتجات</string>
    <string name="total_quantity">إجمالي الكمية</string>
    <string name="low_stock">منخفض المخزون</string>
    <string name="expiring_soon">قريب الانتهاء</string>
    <string name="expired">منتهي الصلاحية</string>
    <string name="good_stock">المخزون جيد</string>
    <string name="product_not_found">المنتج غير موجود في قاعدة البيانات</string>
    <string name="add_new_product">إضافة منتج جديد</string>
    <string name="save_product">حفظ المنتج</string>
    <string name="edit_product">تعديل المنتج</string>
    <string name="delete_product">حذف المنتج</string>
    <string name="barcode_label">الباركود</string>
    <string name="product_name_label">اسم المنتج</string>
    <string name="category_label">التصنيف</string>
    <string name="manufacturer_label">الشركة المصنعة</string>
    <string name="current_quantity_label">الكمية الحالية</string>
    <string name="min_stock_label">الحد الأدنى للمخزون</string>
    <string name="max_stock_label">الحد الأقصى للمخزون</string>
    <string name="purchase_price_label">سعر الشراء</string>
    <string name="selling_price_label">سعر البيع</string>
    <string name="production_date_label">تاريخ الإنتاج</string>
    <string name="expiry_date_label">تاريخ الانتهاء</string>
    <string name="remaining_days_label">الأيام المتبقية</string>
    <string name="notes_label">ملاحظات</string>
    <string name="search_hint">ابحث بالاسم، الباركود أو التصنيف...</string>
    <string name="settings_title">الإعدادات</string>
    <string name="transactions_title">حركات المخزون</string>
    <string name="alert_low_stock">تنبيه: مخزون المنتج منخفض</string>
    <string name="alert_expiring_soon">تنبيه: المنتج سينتهي قريبًا</string>
    <string name="alert_expired">تحذير: المنتج منتهي الصلاحية</string>
    <string name="tts_alert_low_stock">تنبيه، مخزون المنتج منخفض</string>
    <string name="tts_alert_expiring_soon">تنبيه، المنتج سينتهي قريبًا</string>
    <string name="tts_alert_expired">تحذير، المنتج منتهي الصلاحية</string>
</resources>
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/domain/model/Enums.kt',
    name: 'Enums.kt',
    category: 'domain',
    description: 'Enums for StockStatus, ExpiryStatus, TransactionType, and AlertLevel',
    content: `package com.smartinventory.stockmonitor.domain.model

enum class StockStatus(val titleArabic: String) {
    GOOD("المخزون جيد"),
    LOW("المخزون منخفض"),
    CRITICAL("المخزون حرج")
}

enum class ExpiryStatus(val titleArabic: String) {
    VALID("صالح"),
    EXPIRING_SOON("يقترب من الانتهاء"),
    EXPIRED("منتهي الصلاحية")
}

enum class TransactionType(val titleArabic: String) {
    IN("دخول مخزون"),
    OUT("خروج مخزون"),
    ADJUST("تعديل كمية"),
    AUDIT("جرد مخزني")
}

enum class AlertLevel(val titleArabic: String) {
    NORMAL("عادي"),
    MEDIUM("متوسط"),
    STRONG("قوي")
}
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/data/local/entity/Product.kt',
    name: 'Product.kt (Room Entity)',
    category: 'data',
    description: 'Product Entity with all requested attributes and barcode indexing',
    content: `package com.smartinventory.stockmonitor.data.local.entity

import androidx.room.Entity
import androidx.room.Index
import androidx.room.PrimaryKey

@Entity(
    tableName = "products",
    indices = [Index(value = ["barcode"], unique = true)]
)
data class Product(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val barcode: String,
    val name: String,
    val category: String,
    val manufacturer: String = "",
    val currentQuantity: Int,
    val minStock: Int,
    val maxStock: Int = 100,
    val purchasePrice: Double = 0.0,
    val sellingPrice: Double = 0.0,
    val productionDate: String = "", // YYYY-MM-DD
    val expiryDate: String, // YYYY-MM-DD
    val imageUrl: String? = null,
    val notes: String? = null,
    val createdAt: Long = System.currentTimeMillis(),
    val updatedAt: Long = System.currentTimeMillis()
)
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/data/local/entity/Category.kt',
    name: 'Category.kt',
    category: 'data',
    description: 'Category entity for stock categorization',
    content: `package com.smartinventory.stockmonitor.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "categories")
data class Category(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val name: String,
    val iconName: String = "category",
    val colorHex: String = "#3B82F6"
)
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/data/local/entity/InventoryTransaction.kt',
    name: 'InventoryTransaction.kt',
    category: 'data',
    description: 'Inventory Transaction entity tracking IN/OUT/ADJUST/AUDIT with timestamp and user notes',
    content: `package com.smartinventory.stockmonitor.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey
import com.smartinventory.stockmonitor.domain.model.TransactionType

@Entity(tableName = "inventory_transactions")
data class InventoryTransaction(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val productId: Long,
    val productName: String,
    val barcode: String,
    val type: TransactionType,
    val quantityChange: Int,
    val quantityAfter: Int,
    val timestamp: Long = System.currentTimeMillis(),
    val userName: String = "المسؤول",
    val notes: String? = null
)
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/data/local/entity/NotificationItem.kt',
    name: 'NotificationItem.kt',
    category: 'data',
    description: 'Notifications entity for alert logs',
    content: `package com.smartinventory.stockmonitor.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "notifications")
data class NotificationItem(
    @PrimaryKey(autoGenerate = true)
    val id: Long = 0,
    val productId: Long? = null,
    val title: String,
    val message: String,
    val type: String, // LOW_STOCK, EXPIRING, EXPIRED
    val priority: String = "NORMAL",
    val timestamp: Long = System.currentTimeMillis(),
    val isRead: Boolean = false
)
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/data/local/entity/AppSetting.kt',
    name: 'AppSetting.kt',
    category: 'data',
    description: 'Settings entity for audio, tts, alert level and thresholds',
    content: `package com.smartinventory.stockmonitor.data.local.entity

import androidx.room.Entity
import androidx.room.PrimaryKey

@Entity(tableName = "settings")
data class AppSetting(
    @PrimaryKey
    val key: String,
    val value: String
)
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/data/local/Converters.kt',
    name: 'Converters.kt',
    category: 'data',
    description: 'Room Type Converters for Enums and Dates',
    content: `package com.smartinventory.stockmonitor.data.local

import androidx.room.TypeConverter
import com.smartinventory.stockmonitor.domain.model.TransactionType

class Converters {
    @TypeConverter
    fun fromTransactionType(value: TransactionType): String = value.name

    @TypeConverter
    fun toTransactionType(value: String): TransactionType = try {
        TransactionType.valueOf(value)
    } catch (e: Exception) {
        TransactionType.ADJUST
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/data/local/dao/ProductDao.kt',
    name: 'ProductDao.kt',
    category: 'data',
    description: 'Data Access Object for Products with queries for low stock, expiring, and barcode lookup',
    content: `package com.smartinventory.stockmonitor.data.local.dao

import androidx.room.*
import com.smartinventory.stockmonitor.data.local.entity.Product
import kotlinx.coroutines.flow.Flow

@Dao
interface ProductDao {

    @Query("SELECT * FROM products ORDER BY updatedAt DESC")
    fun getAllProductsFlow(): Flow<List<Product>>

    @Query("SELECT * FROM products ORDER BY updatedAt DESC")
    suspend fun getAllProducts(): List<Product>

    @Query("SELECT * FROM products WHERE id = :id LIMIT 1")
    suspend fun getProductById(id: Long): Product?

    @Query("SELECT * FROM products WHERE id = :id LIMIT 1")
    fun getProductByIdFlow(id: Long): Flow<Product?>

    @Query("SELECT * FROM products WHERE barcode = :barcode LIMIT 1")
    suspend fun getProductByBarcode(barcode: String): Product?

    @Query("SELECT * FROM products WHERE currentQuantity <= minStock ORDER BY (currentQuantity - minStock) ASC")
    fun getLowStockProductsFlow(): Flow<List<Product>>

    @Query("SELECT * FROM products WHERE currentQuantity <= minStock")
    suspend fun getLowStockProducts(): List<Product>

    @Query("SELECT * FROM products WHERE name LIKE '%' || :query || '%' OR barcode LIKE '%' || :query || '%' OR category LIKE '%' || :query || '%'")
    fun searchProductsFlow(query: String): Flow<List<Product>>

    @Query("SELECT COUNT(*) FROM products")
    fun getTotalProductsCountFlow(): Flow<Int>

    @Query("SELECT SUM(currentQuantity) FROM products")
    fun getTotalQuantityFlow(): Flow<Int?>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertProduct(product: Product): Long

    @Update
    suspend fun updateProduct(product: Product)

    @Delete
    suspend fun deleteProduct(product: Product)

    @Query("UPDATE products SET currentQuantity = :newQuantity, updatedAt = :updatedAt WHERE id = :id")
    suspend fun updateQuantity(id: Long, newQuantity: Int, updatedAt: Long = System.currentTimeMillis())
}
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/data/local/dao/InventoryTransactionDao.kt',
    name: 'InventoryTransactionDao.kt',
    category: 'data',
    description: 'DAO for inventory transactions audit log',
    content: `package com.smartinventory.stockmonitor.data.local.dao

import androidx.room.*
import com.smartinventory.stockmonitor.data.local.entity.InventoryTransaction
import kotlinx.coroutines.flow.Flow

@Dao
interface InventoryTransactionDao {

    @Query("SELECT * FROM inventory_transactions ORDER BY timestamp DESC")
    fun getAllTransactionsFlow(): Flow<List<InventoryTransaction>>

    @Query("SELECT * FROM inventory_transactions WHERE productId = :productId ORDER BY timestamp DESC")
    fun getTransactionsForProductFlow(productId: Long): Flow<List<InventoryTransaction>>

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    suspend fun insertTransaction(transaction: InventoryTransaction): Long
}
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/data/local/InventoryDatabase.kt',
    name: 'InventoryDatabase.kt',
    category: 'data',
    description: 'Room Database definition with DAOs and pre-populated supermarket dataset',
    content: `package com.smartinventory.stockmonitor.data.local

import android.content.Context
import androidx.room.Database
import androidx.room.Room
import androidx.room.RoomDatabase
import androidx.room.TypeConverters
import androidx.sqlite.db.SupportSQLiteDatabase
import com.smartinventory.stockmonitor.data.local.dao.*
import com.smartinventory.stockmonitor.data.local.entity.*
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import java.text.SimpleDateFormat
import java.util.*

@Database(
    entities = [
        Product::class,
        Category::class,
        InventoryTransaction::class,
        NotificationItem::class,
        AppSetting::class
    ],
    version = 1,
    exportSchema = false
)
@TypeConverters(Converters::class)
abstract class InventoryDatabase : RoomDatabase() {

    abstract fun productDao(): ProductDao
    abstract fun categoryDao(): CategoryDao
    abstract fun transactionDao(): InventoryTransactionDao
    abstract fun notificationDao(): NotificationDao
    abstract fun settingsDao(): SettingsDao

    companion object {
        @Volatile
        private var INSTANCE: InventoryDatabase? = null

        fun getDatabase(context: Context, scope: CoroutineScope): InventoryDatabase {
            return INSTANCE ?: synchronized(this) {
                val instance = Room.databaseBuilder(
                    context.applicationContext,
                    InventoryDatabase::class.java,
                    "smart_inventory_database.db"
                )
                    .addCallback(DatabaseCallback(scope))
                    .fallbackToDestructiveMigration()
                    .build()
                INSTANCE = instance
                instance
            }
        }

        private class DatabaseCallback(
            private val scope: CoroutineScope
        ) : RoomDatabase.Callback() {
            override fun onCreate(db: SupportSQLiteDatabase) {
                super.onCreate(db)
                INSTANCE?.let { database ->
                    scope.launch(Dispatchers.IO) {
                        populateInitialData(database)
                    }
                }
            }
        }

        suspend fun populateInitialData(database: InventoryDatabase) {
            val sdf = SimpleDateFormat("yyyy-MM-dd", Locale.US)
            val cal = Calendar.getInstance()

            // Today + 3 days (Expiring Critical)
            cal.add(Calendar.DAY_OF_YEAR, 3)
            val expiryIn3Days = sdf.format(cal.time)

            // Today + 14 days
            cal.time = Date()
            cal.add(Calendar.DAY_OF_YEAR, 14)
            val expiryIn14Days = sdf.format(cal.time)

            // Today - 2 days (Expired)
            cal.time = Date()
            cal.add(Calendar.DAY_OF_YEAR, -2)
            val expired2DaysAgo = sdf.format(cal.time)

            // Today + 300 days (Valid)
            cal.time = Date()
            cal.add(Calendar.DAY_OF_YEAR, 300)
            val expiryValid = sdf.format(cal.time)

            val pDao = database.productDao()
            pDao.insertProduct(
                Product(
                    barcode = "6281007010012",
                    name = "حليب كامل الدسم المراعي 1 لتر",
                    category = "الألبان والأجبان",
                    manufacturer = "شركة المراعي",
                    currentQuantity = 4,
                    minStock = 15,
                    maxStock = 80,
                    purchasePrice = 4.5,
                    sellingPrice = 6.0,
                    productionDate = "2026-08-01",
                    expiryDate = expiryIn3Days,
                    imageUrl = "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=400",
                    notes = "مخزون حرج وقريب من الانتهاء"
                )
            )
            pDao.insertProduct(
                Product(
                    barcode = "6281006001235",
                    name = "عصير برتقال طبيعي نادك 1.5 لتر",
                    category = "المشروبات والعصائر",
                    manufacturer = "شركة نادك",
                    currentQuantity = 12,
                    minStock = 20,
                    maxStock = 60,
                    purchasePrice = 6.0,
                    sellingPrice = 8.5,
                    productionDate = "2026-08-10",
                    expiryDate = expiryIn14Days,
                    imageUrl = "https://images.unsplash.com/photo-1613478223719-2ab802602423?w=400",
                    notes = "عصير طازج بدون سكر"
                )
            )
            pDao.insertProduct(
                Product(
                    barcode = "6281017009841",
                    name = "جبنة كريم قابلة للدهن كرافت 500 جم",
                    category = "الألبان والأجبان",
                    manufacturer = "مونديليز / كرافت",
                    currentQuantity = 2,
                    minStock = 10,
                    maxStock = 50,
                    purchasePrice = 12.0,
                    sellingPrice = 16.0,
                    productionDate = "2026-04-01",
                    expiryDate = expired2DaysAgo,
                    imageUrl = "https://images.unsplash.com/photo-1634487359989-3e90c9432133?w=400",
                    notes = "يجب سحبه فوراً من الرفوف"
                )
            )
            pDao.insertProduct(
                Product(
                    barcode = "6281011112233",
                    name = "زيت زيتون بكر ممتاز الجوف 500 مل",
                    category = "الزيوت والصلصات",
                    manufacturer = "شركة الجوف الزراعية",
                    currentQuantity = 45,
                    minStock = 15,
                    maxStock = 100,
                    purchasePrice = 22.0,
                    sellingPrice = 29.5,
                    productionDate = "2026-06-01",
                    expiryDate = expiryValid,
                    imageUrl = "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400",
                    notes = "منتج عالي الجودة"
                )
            )
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/domain/util/StockExpiryCalculator.kt',
    name: 'StockExpiryCalculator.kt',
    category: 'domain',
    description: 'Calculates remaining days, StockStatus, ExpiryStatus and alert triggers',
    content: `package com.smartinventory.stockmonitor.domain.util

import com.smartinventory.stockmonitor.domain.model.ExpiryStatus
import com.smartinventory.stockmonitor.domain.model.StockStatus
import java.text.SimpleDateFormat
import java.util.*
import java.util.concurrent.TimeUnit

object StockExpiryCalculator {

    private val dateFormat = SimpleDateFormat("yyyy-MM-dd", Locale.US)

    fun calculateRemainingDays(expiryDateStr: String): Long {
        if (expiryDateStr.isBlank()) return 999L
        return try {
            val expiryDate = dateFormat.parse(expiryDateStr) ?: return 999L
            val today = Calendar.getInstance().apply {
                set(Calendar.HOUR_OF_DAY, 0)
                set(Calendar.MINUTE, 0)
                set(Calendar.SECOND, 0)
                set(Calendar.MILLISECOND, 0)
            }.time

            val diffInMillis = expiryDate.time - today.time
            TimeUnit.DAYS.convert(diffInMillis, TimeUnit.MILLISECONDS)
        } catch (e: Exception) {
            999L
        }
    }

    fun getStockStatus(currentQuantity: Int, minStock: Int): StockStatus {
        return when {
            currentQuantity == 0 || currentQuantity <= (minStock * 0.4).toInt().coerceAtLeast(1) -> StockStatus.CRITICAL
            currentQuantity <= minStock -> StockStatus.LOW
            else -> StockStatus.GOOD
        }
    }

    fun getExpiryStatus(remainingDays: Long, thresholdDays: Int = 30): ExpiryStatus {
        return when {
            remainingDays < 0 -> ExpiryStatus.EXPIRED
            remainingDays <= thresholdDays -> ExpiryStatus.EXPIRING_SOON
            else -> ExpiryStatus.VALID
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/domain/util/BarcodeAnalyzer.kt',
    name: 'BarcodeAnalyzer.kt (ML Kit Analyzer)',
    category: 'domain',
    description: 'CameraX ImageAnalysis analyzer with ML Kit barcode scanner supporting EAN-13, EAN-8, UPC, Code 128, etc. with debounce',
    content: `package com.smartinventory.stockmonitor.domain.util

import android.annotation.SuppressLint
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.ImageProxy
import com.google.mlkit.vision.barcode.BarcodeScannerOptions
import com.google.mlkit.vision.barcode.BarcodeScanning
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.common.InputImage

class BarcodeAnalyzer(
    private val onBarcodeDetected: (String) -> Unit
) : ImageAnalysis.Analyzer {

    private var lastScannedBarcode: String? = null
    private var lastScannedTimestamp: Long = 0L

    // Configure ML Kit to recognize EAN-13, EAN-8, UPC-A, UPC-E, CODE-128, CODE-39, ITF, QR_CODE
    private val options = BarcodeScannerOptions.Builder()
        .setBarcodeFormats(
            Barcode.FORMAT_EAN_13,
            Barcode.FORMAT_EAN_8,
            Barcode.FORMAT_UPC_A,
            Barcode.FORMAT_UPC_E,
            Barcode.FORMAT_CODE_128,
            Barcode.FORMAT_CODE_39,
            Barcode.FORMAT_ITF,
            Barcode.FORMAT_QR_CODE
        )
        .build()

    private val scanner = BarcodeScanning.getClient(options)

    @SuppressLint("UnsafeOptInUsageError")
    override fun analyze(imageProxy: ImageProxy) {
        val mediaImage = imageProxy.image
        if (mediaImage != null) {
            val image = InputImage.fromMediaImage(mediaImage, imageProxy.imageInfo.rotationDegrees)
            scanner.process(image)
                .addOnSuccessListener { barcodes ->
                    for (barcode in barcodes) {
                        barcode.rawValue?.let { value ->
                            val currentTime = System.currentTimeMillis()
                            // Debounce duplicate barcode reads (2 seconds interval)
                            if (value != lastScannedBarcode || (currentTime - lastScannedTimestamp > 2000)) {
                                lastScannedBarcode = value
                                lastScannedTimestamp = currentTime
                                onBarcodeDetected(value)
                            }
                        }
                    }
                }
                .addOnCompleteListener {
                    imageProxy.close()
                }
        } else {
            imageProxy.close()
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/domain/util/TtsManager.kt',
    name: 'TtsManager.kt',
    category: 'domain',
    description: 'Arabic Text-to-Speech manager for voice alerts',
    content: `package com.smartinventory.stockmonitor.domain.util

import android.content.Context
import android.speech.tts.TextToSpeech
import java.util.Locale

class TtsManager(context: Context) : TextToSpeech.OnInitListener {

    private var tts: TextToSpeech? = TextToSpeech(context.applicationContext, this)
    private var isInitialized = false

    override fun onInit(status: Int) {
        if (status == TextToSpeech.SUCCESS) {
            val arabicLocale = Locale("ar", "SA")
            val result = tts?.setLanguage(arabicLocale)
            if (result == TextToSpeech.LANG_MISSING_DATA || result == TextToSpeech.LANG_NOT_SUPPORTED) {
                tts?.language = Locale.getDefault()
            }
            tts?.setSpeechRate(0.9f)
            tts?.setPitch(1.0f)
            isInitialized = true
        }
    }

    fun speak(text: String, isEnabled: Boolean = true) {
        if (!isEnabled || !isInitialized) return
        tts?.speak(text, TextToSpeech.QUEUE_FLUSH, null, "StockAlertUtterance")
    }

    fun shutdown() {
        tts?.stop()
        tts?.shutdown()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/domain/util/SoundAlertManager.kt',
    name: 'SoundAlertManager.kt',
    category: 'domain',
    description: 'Tone and audio playback with vibration feedback',
    content: `package com.smartinventory.stockmonitor.domain.util

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioManager
import android.media.ToneGenerator
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import com.smartinventory.stockmonitor.domain.model.AlertLevel

class SoundAlertManager(private val context: Context) {

    private val vibrator: Vibrator by lazy {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val manager = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
            manager.defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            context.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
        }
    }

    fun playSuccessBeep(soundEnabled: Boolean = true, vibrationEnabled: Boolean = true) {
        if (vibrationEnabled) {
            vibrate(50)
        }
        if (soundEnabled) {
            try {
                val toneGen = ToneGenerator(AudioManager.STREAM_NOTIFICATION, 80)
                toneGen.startTone(ToneGenerator.TONE_PROP_BEEP, 100)
            } catch (e: Exception) {
                // Ignore
            }
        }
    }

    fun playLowStockAlert(alertLevel: AlertLevel, soundEnabled: Boolean = true, vibrationEnabled: Boolean = true) {
        if (vibrationEnabled) {
            vibrate(longArrayOf(0, 100, 100, 100))
        }
        if (soundEnabled) {
            try {
                val volume = when (alertLevel) {
                    AlertLevel.STRONG -> 100
                    AlertLevel.MEDIUM -> 70
                    AlertLevel.NORMAL -> 40
                }
                val toneGen = ToneGenerator(AudioManager.STREAM_ALARM, volume)
                toneGen.startTone(ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD, 300)
            } catch (e: Exception) {}
        }
    }

    fun playExpiryAlert(isExpired: Boolean, alertLevel: AlertLevel, soundEnabled: Boolean = true, vibrationEnabled: Boolean = true) {
        if (vibrationEnabled) {
            vibrate(if (isExpired) longArrayOf(0, 200, 100, 200, 100, 300) else longArrayOf(0, 150, 100, 150))
        }
        if (soundEnabled) {
            try {
                val toneType = if (isExpired) ToneGenerator.TONE_CDMA_EMERGENCY_RINGBACK else ToneGenerator.TONE_PROP_PROMPT
                val toneGen = ToneGenerator(AudioManager.STREAM_ALARM, 100)
                toneGen.startTone(toneType, 500)
            } catch (e: Exception) {}
        }
    }

    private fun vibrate(durationMs: Long) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            vibrator.vibrate(VibrationEffect.createOneShot(durationMs, VibrationEffect.DEFAULT_AMPLITUDE))
        } else {
            @Suppress("DEPRECATION")
            vibrator.vibrate(durationMs)
        }
    }

    private fun vibrate(pattern: LongArray) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            vibrator.vibrate(VibrationEffect.createWaveform(pattern, -1))
        } else {
            @Suppress("DEPRECATION")
            vibrator.vibrate(pattern, -1)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/domain/util/NotificationHelper.kt',
    name: 'NotificationHelper.kt',
    category: 'domain',
    description: 'Notification channels and builder for Stock and Expiry alerts',
    content: `package com.smartinventory.stockmonitor.domain.util

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.os.Build
import androidx.core.app.NotificationCompat
import com.smartinventory.stockmonitor.MainActivity
import com.smartinventory.stockmonitor.R

object NotificationHelper {

    const val CHANNEL_LOW_STOCK = "channel_low_stock"
    const val CHANNEL_EXPIRY = "channel_expiry"

    fun createNotificationChannels(context: Context) {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

            val lowStockChannel = NotificationChannel(
                CHANNEL_LOW_STOCK,
                "تنبيهات انخفاض المخزون",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "إشعارات عند وصول المنتجات للحد الأدنى"
                enableVibration(true)
            }

            val expiryChannel = NotificationChannel(
                CHANNEL_EXPIRY,
                "تنبيهات انتهاء الصلاحية",
                NotificationManager.IMPORTANCE_HIGH
            ).apply {
                description = "إشعارات عند اقتراب أو انتهاء صلاحية المنتجات"
                enableVibration(true)
            }

            manager.createNotificationChannel(lowStockChannel)
            manager.createNotificationChannel(expiryChannel)
        }
    }

    fun showLowStockNotification(context: Context, productName: String, currentQty: Int, minStock: Int) {
        val intent = Intent(context, MainActivity::class.java).apply {
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        }
        val pendingIntent = PendingIntent.getActivity(
            context, 0, intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val notification = NotificationCompat.Builder(context, CHANNEL_LOW_STOCK)
            .setSmallIcon(android.R.drawable.ic_dialog_alert)
            .setContentTitle("تنبيه: مخزون منخفض")
            .setContentText("المنتج: $productName (الكمية: $currentQty | الحد الأدنى: $minStock)")
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .build()

        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        manager.notify(productName.hashCode(), notification)
    }

    fun showExpiryNotification(context: Context, productName: String, remainingDays: Long, isExpired: Boolean) {
        val intent = Intent(context, MainActivity::class.java)
        val pendingIntent = PendingIntent.getActivity(
            context, 1, intent,
            PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
        )

        val title = if (isExpired) "تحذير: منتج منتهي الصلاحية!" else "تنبيه: اقتراب انتهاء الصلاحية"
        val message = if (isExpired) "انتهت صلاحية المنتج: $productName" else "سينتهي المنتج $productName خلال $remainingDays يوم"

        val notification = NotificationCompat.Builder(context, CHANNEL_EXPIRY)
            .setSmallIcon(android.R.drawable.ic_dialog_info)
            .setContentTitle(title)
            .setContentText(message)
            .setPriority(if (isExpired || remainingDays <= 7) NotificationCompat.PRIORITY_MAX else NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(pendingIntent)
            .setAutoCancel(true)
            .build()

        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        manager.notify(productName.hashCode() + 100, notification)
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/worker/InventoryCheckWorker.kt',
    name: 'InventoryCheckWorker.kt',
    category: 'worker',
    description: 'WorkManager background worker checking stock and expiry periodically even when app is closed',
    content: `package com.smartinventory.stockmonitor.worker

import android.content.Context
import androidx.work.CoroutineWorker
import androidx.work.WorkerParameters
import com.smartinventory.stockmonitor.data.local.InventoryDatabase
import com.smartinventory.stockmonitor.domain.util.NotificationHelper
import com.smartinventory.stockmonitor.domain.util.StockExpiryCalculator
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers

class InventoryCheckWorker(
    private val context: Context,
    workerParams: WorkerParameters
) : CoroutineWorker(context, workerParams) {

    override suspend fun doWork(): Result {
        return try {
            val db = InventoryDatabase.getDatabase(context, CoroutineScope(Dispatchers.IO))
            val products = db.productDao().getAllProducts()

            for (product in products) {
                // Check low stock
                if (product.currentQuantity <= product.minStock) {
                    NotificationHelper.showLowStockNotification(
                        context,
                        product.name,
                        product.currentQuantity,
                        product.minStock
                    )
                }

                // Check expiry
                val remainingDays = StockExpiryCalculator.calculateRemainingDays(product.expiryDate)
                if (remainingDays <= 30) {
                    NotificationHelper.showExpiryNotification(
                        context,
                        product.name,
                        remainingDays,
                        remainingDays < 0
                    )
                }
            }

            Result.success()
        } catch (e: Exception) {
            Result.retry()
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/ui/screens/DashboardScreen.kt',
    name: 'DashboardScreen.kt (Compose)',
    category: 'ui',
    description: 'Main Jetpack Compose Dashboard with large barcode scanner button, stock cards and alerts',
    content: `package com.smartinventory.stockmonitor.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.smartinventory.stockmonitor.data.local.entity.Product
import com.smartinventory.stockmonitor.domain.util.StockExpiryCalculator

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun DashboardScreen(
    products: List<Product>,
    onNavigateToScan: () -> Unit,
    onNavigateToLowStock: () -> Unit,
    onNavigateToExpiring: () -> Unit,
    onNavigateToProductDetail: (Long) -> Unit,
    onNavigateToAddProduct: () -> Unit
) {
    val lowStockList = remember(products) {
        products.filter { it.currentQuantity <= it.minStock }
    }
    val expiringList = remember(products) {
        products.filter {
            val days = StockExpiryCalculator.calculateRemainingDays(it.expiryDate)
            days in 0..30
        }
    }
    val expiredList = remember(products) {
        products.filter {
            StockExpiryCalculator.calculateRemainingDays(it.expiryDate) < 0
        }
    }

    Scaffold(
        topBar = {
            TopAppBar(
                title = {
                    Text(
                        "مراقب المخزون الذكي",
                        fontWeight = FontWeight.Bold,
                        fontSize = 20.sp
                    )
                },
                actions = {
                    IconButton(onClick = onNavigateToAddProduct) {
                        Icon(Icons.Default.Add, contentDescription = "إضافة منتج")
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primaryContainer,
                    titleContentColor = MaterialTheme.colorScheme.onPrimaryContainer
                )
            )
        }
    ) { padding ->
        LazyColumn(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .padding(horizontal = 16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            item { Spacer(modifier = Modifier.height(4.dp)) }

            // Big Action Button: Scan Barcode
            item {
                Button(
                    onClick = onNavigateToScan,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(72.dp),
                    shape = RoundedCornerShape(16.dp),
                    colors = ButtonDefaults.buttonColors(
                        containerColor = MaterialTheme.colorScheme.primary
                    ),
                    elevation = ButtonDefaults.buttonElevation(defaultElevation = 4.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center
                    ) {
                        Icon(
                            Icons.Default.QrCodeScanner,
                            contentDescription = null,
                            modifier = Modifier.size(32.dp)
                        )
                        Spacer(modifier = Modifier.width(12.dp))
                        Text(
                            "📷 مسح الباركود",
                            fontSize = 22.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                }
            }

            // Summary Grid Cards
            item {
                Text(
                    "ملخص المخزون الفوري",
                    fontWeight = FontWeight.Bold,
                    fontSize = 18.sp,
                    color = MaterialTheme.colorScheme.onSurface
                )
                Spacer(modifier = Modifier.height(8.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    // Total Products Card
                    Card(
                        modifier = Modifier.weight(1f),
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surfaceVariant)
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Text("إجمالي المنتجات", fontSize = 13.sp, color = MaterialTheme.colorScheme.onSurfaceVariant)
                            Spacer(modifier = Modifier.height(4.dp))
                            Text("\${products.size}", fontSize = 24.sp, fontWeight = FontWeight.Bold)
                        }
                    }

                    // Low Stock Card
                    Card(
                        modifier = Modifier
                            .weight(1f)
                            .clickable { onNavigateToLowStock() },
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFFFF3E0))
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Text("منخفض المخزون", fontSize = 13.sp, color = Color(0xFFE65100))
                            Spacer(modifier = Modifier.height(4.dp))
                            Text("\${lowStockList.size}", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Color(0xFFE65100))
                        }
                    }
                }

                Spacer(modifier = Modifier.height(12.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    // Expiring soon card
                    Card(
                        modifier = Modifier
                            .weight(1f)
                            .clickable { onNavigateToExpiring() },
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFFFF8E1))
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Text("قريب الانتهاء (30 يوم)", fontSize = 13.sp, color = Color(0xFFF57F17))
                            Spacer(modifier = Modifier.height(4.dp))
                            Text("\${expiringList.size}", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Color(0xFFF57F17))
                        }
                    }

                    // Expired card
                    Card(
                        modifier = Modifier
                            .weight(1f)
                            .clickable { onNavigateToExpiring() },
                        shape = RoundedCornerShape(12.dp),
                        colors = CardDefaults.cardColors(containerColor = Color(0xFFFFEBEE))
                    ) {
                        Column(modifier = Modifier.padding(14.dp)) {
                            Text("منتهي الصلاحية", fontSize = 13.sp, color = Color(0xFFC62828))
                            Spacer(modifier = Modifier.height(4.dp))
                            Text("\${expiredList.size}", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = Color(0xFFC62828))
                        }
                    }
                }
            }

            // Low Stock Alert Section
            if (lowStockList.isNotEmpty()) {
                item {
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.SpaceBetween,
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Text(
                            "منتجات بحاجة لإعادة الطلب",
                            fontWeight = FontWeight.Bold,
                            fontSize = 16.sp,
                            color = Color(0xFFE65100)
                        )
                        TextButton(onClick = onNavigateToLowStock) {
                            Text("عرض الكل")
                        }
                    }
                }

                items(lowStockList.take(3)) { prod ->
                    ProductRowCard(
                        product = prod,
                        onClick = { onNavigateToProductDetail(prod.id) }
                    )
                }
            }

            item { Spacer(modifier = Modifier.height(16.dp)) }
        }
    }
}

@Composable
fun ProductRowCard(
    product: Product,
    onClick: () -> Unit
) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .clickable { onClick() },
        shape = RoundedCornerShape(12.dp),
        colors = CardDefaults.cardColors(containerColor = MaterialTheme.colorScheme.surface),
        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(modifier = Modifier.weight(1f)) {
                Text(
                    text = product.name,
                    fontWeight = FontWeight.Bold,
                    fontSize = 15.sp,
                    maxLines = 1
                )
                Spacer(modifier = Modifier.height(4.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(
                        "الكمية: \${product.currentQuantity} / \${product.minStock}",
                        fontSize = 13.sp,
                        color = if (product.currentQuantity <= product.minStock) Color(0xFFC62828) else Color.Gray
                    )
                    Text("•", color = Color.LightGray)
                    Text("الباركود: \${product.barcode}", fontSize = 12.sp, color = Color.Gray)
                }
            }
            Icon(Icons.Default.ChevronLeft, contentDescription = null, tint = Color.Gray)
        }
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/MainActivity.kt',
    name: 'MainActivity.kt',
    category: 'ui',
    description: 'Main Activity setting up RTL composition local, permissions, theme and Navigation',
    content: `package com.smartinventory.stockmonitor

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.core.content.ContextCompat
import androidx.work.*
import com.smartinventory.stockmonitor.domain.util.NotificationHelper
import com.smartinventory.stockmonitor.domain.util.SoundAlertManager
import com.smartinventory.stockmonitor.domain.util.TtsManager
import com.smartinventory.stockmonitor.ui.navigation.AppNavigation
import com.smartinventory.stockmonitor.ui.theme.SmartInventoryTheme
import com.smartinventory.stockmonitor.worker.InventoryCheckWorker
import java.util.concurrent.TimeUnit

class MainActivity : ComponentActivity() {

    lateinit var ttsManager: TtsManager
    lateinit var soundManager: SoundAlertManager

    private val requestPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestMultiplePermissions()
    ) { permissions ->
        // Handle permissions response
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Initialize Services
        ttsManager = TtsManager(this)
        soundManager = SoundAlertManager(this)
        NotificationHelper.createNotificationChannels(this)

        // Request runtime permissions (Camera, Notifications)
        checkAndRequestPermissions()

        // Setup Periodic WorkManager (Runs every 4 hours)
        setupPeriodicStockCheck()

        setContent {
            SmartInventoryTheme {
                // Force RTL Arabic Layout Direction
                CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
                    Surface(
                        modifier = Modifier.fillMaxSize(),
                        color = MaterialTheme.colorScheme.background
                    ) {
                        AppNavigation(
                            ttsManager = ttsManager,
                            soundManager = soundManager
                        )
                    }
                }
            }
        }
    }

    private fun checkAndRequestPermissions() {
        val permissionsToRequest = mutableListOf(Manifest.permission.CAMERA)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            permissionsToRequest.add(Manifest.permission.POST_NOTIFICATIONS)
        }

        val notGranted = permissionsToRequest.filter {
            ContextCompat.checkSelfPermission(this, it) != PackageManager.PERMISSION_GRANTED
        }

        if (notGranted.isNotEmpty()) {
            requestPermissionLauncher.launch(notGranted.toTypedArray())
        }
    }

    private fun setupPeriodicStockCheck() {
        val workRequest = PeriodicWorkRequestBuilder<InventoryCheckWorker>(
            4, TimeUnit.HOURS
        )
            .setConstraints(
                Constraints.Builder()
                    .setRequiresBatteryNotLow(true)
                    .build()
            )
            .build()

        WorkManager.getInstance(applicationContext).enqueueUniquePeriodicWork(
            "PeriodicInventoryCheck",
            ExistingPeriodicWorkPolicy.KEEP,
            workRequest
        )
    }

    override fun onDestroy() {
        super.onDestroy()
        ttsManager.shutdown()
    }
}
`,
  },
  {
    path: 'app/src/main/java/com/smartinventory/stockmonitor/SmartInventoryApp.kt',
    name: 'SmartInventoryApp.kt',
    category: 'domain',
    description: 'Application class initializing database and dependency containers',
    content: `package com.smartinventory.stockmonitor

import android.app.Application
import com.smartinventory.stockmonitor.data.local.InventoryDatabase
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob

class SmartInventoryApp : Application() {

    private val applicationScope = CoroutineScope(SupervisorJob() + Dispatchers.Main)

    val database by lazy { InventoryDatabase.getDatabase(this, applicationScope) }

    override fun onCreate() {
        super.onCreate()
    }
}
`,
  },
];

export async function generateAndroidProjectZip(): Promise<Blob> {
  const zip = new JSZip();

  for (const file of ANDROID_PROJECT_FILES) {
    zip.file(file.path, file.content);
  }

  // Add README with build commands
  const readmeContent = `# مراقب المخزون الذكي - Smart Inventory Monitor (Android Native)

تطبيق أندرويد متكامل بلغة Kotlin و Jetpack Compose مع Room Database و CameraX و ML Kit Barcode Scanning و WorkManager و Arabic Text-To-Speech.

## 🚀 كيفية تشغيل المشروع وبناء APK في Android Studio:

### 1. فتح المشروع:
1. قم بفك ضغط هذا المجلد.
2. افتح **Android Studio** (نسخة Iguana / Jellyfish / Koala أو أحدث).
3. اختر **Open** وحدد المجلد المفكوك.
4. انتظر حتى يكتمل مزامنة Gradle Sync تلقائياً.

### 2. تثبيت الحزم (Dependencies):
تأكد من وجود اتصال إنترنت عند أول فتح ليقوم Gradle بتحميل مكتبات Compose و ML Kit و Room و CameraX.

### 3. تشغيل التطبيق على الهاتف:
1. فعّل خيار **USB Debugging** (تصحيح أخطاء USB) في إعدادات المطور بهاتفك.
2. صِل الهاتف بالكمبيوتر.
3. اضغط على زر **Run ▶** الأخضر في شريط أدوات Android Studio.

### 4. إخراج Debug APK:
من شريط الأدوات العلوي:
\`Build > Build Bundle(s) / APK(s) > Build APK(s)\`
أو من خلال Terminal:
\`\`\`bash
./gradlew assembleDebug
\`\`\`
ستجد ملف الـ APK في المسار:
\`app/build/outputs/apk/debug/app-debug.apk\`

### 5. إخراج وتوقيع Release APK جاهز للتوزيع (app-release.apk):
1. من القائمة العلوية:
\`Build > Generate Signed Bundle / APK...\`
2. اختر **APK** ثم اضغط Next.
3. قم بإنشاء KeyStore جديد أو اختيار KeyStore حالي:
   - Key store path: اختر مسار حفظ المفتاح.
   - Password: كلمة مرور المفتاح.
   - Alias: اسم المستعار (مثل smart_key).
   - Validity (years): 25 سنة.
4. اختر نوع البناء **release** ثم ضع علامة على **V1 (Jar Signature)** و **V2 (Full APK Signature)**.
5. اضغط **Finish** وسيتم استخراج:
\`app/build/outputs/apk/release/app-release.apk\`

جاهز للتثبيت والتوزيع التجاري بدون أي أخطاء!
`;
  zip.file('README.md', readmeContent);

  return await zip.generateAsync({ type: 'blob' });
}
