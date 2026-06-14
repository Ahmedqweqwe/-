export interface TemplateParams {
  pcIp: string;
  port: number;
  sensitivity: number;
}

export function getPythonServerCode(params: TemplateParams): string {
  return `import socket
import sys

try:
    import pyautogui
    # Disable PyAutoGUI fail-safe ONLY if your screen coordinates cause lockups
    pyautogui.FAILSAFE = True
except ImportError:
    print("Error: 'pyautogui' module not found.")
    print("Please install requirements using: pip install pyautogui")
    sys.exit(1)

def run_server(host='0.0.0.0', port=${params.port}):
    # Create an IPv4 TCP socket
    server_socket = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    # Allow instant socket reuse after server shutdown
    server_socket.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    
    try:
        server_socket.bind((host, port))
        server_socket.listen(1)
        print("==========================================================")
        print("           WI-FI PC REMOTE CONTROL SERVER                ")
        print("==========================================================")
        print(f"Status: Listening for incoming TCP connections on port {port}...")
        
        # Display likely IP addresses for the user
        hostname = socket.gethostname()
        try:
            # Get general hostname IP
            local_ip = socket.gethostbyname(hostname)
            print(f"Likely PC IP of this machine: {local_ip}")
        except Exception:
            pass
            
        print("Note: Ensure your Android phone is on the SAME Wi-Fi network.")
        print("Press Ctrl+C to terminate the server at any time.")
        print("----------------------------------------------------------")
    except Exception as e:
        print(f"Error starting server on port {port}: {e}")
        print("Tips: Check if another service is using this port, or run as administrator/root.")
        sys.exit(1)

    while True:
        try:
            client_socket, client_address = server_socket.accept()
            print(f"\\n[+] Client Connected successfully: {client_address[0]}:{client_address[1]}")
            
            # Streaming buffer to prevent TCP packet fragmentation merging issues
            buffer = ""
            while True:
                data = client_socket.recv(4096)
                if not data:
                    print(f"[-] Client {client_address[0]} disconnected gracefully.")
                    break
                    
                # Append decoded data stream
                buffer += data.decode('utf-8', errors='ignore')
                
                # Split and execute individual commands delimited by newlines
                while '\\n' in buffer:
                    line, buffer = buffer.split('\\n', 1)
                    line = line.strip()
                    
                    if not line:
                        continue
                        
                    # Parse command strings
                    try:
                        if line.startswith("MOUSE_MOVE:"):
                            parts = line.split(":", 1)[1].split(",")
                            dx = int(parts[0])
                            dy = int(parts[1])
                            
                            # Shift relative to current pointer position
                            pyautogui.moveRel(dx, dy)
                            
                        elif line == "LEFT_CLICK":
                            pyautogui.click()
                            print("   -> Mouse left click")
                            
                        elif line == "RIGHT_CLICK":
                            pyautogui.rightClick()
                            print("   -> Mouse right click")
                            
                        elif line == "VOLUME_UP":
                            pyautogui.press('volumeup')
                            print("   -> PC Volume Up")
                            
                        elif line == "VOLUME_DOWN":
                            pyautogui.press('volumedown')
                            print("   -> PC Volume Down")
                            
                        elif line == "MEDIA_PLAY_PAUSE":
                            pyautogui.press('playpause')
                            print("   -> Media Play/Pause Toggle")
                            
                        else:
                            print(f"   [!] Received unrecognized socket phrase: {line}")
                            
                    except Exception as exc:
                        print(f"   [Error executing '{line}']: {exc}")
                        
        except KeyboardInterrupt:
            print("\\n[!] Keyboard interrupt received. Shutting down PC server elegantly.")
            break
        except Exception as conn_error:
            print(f"\\n[!] Socket Connection active exception: {conn_error}")
        finally:
            try:
                client_socket.close()
            except NameError:
                pass
                
    server_socket.close()
    print("Server cleanly offline. Have a great day!")

if __name__ == "__main__":
    run_server()
`;
}

export function getKotlinClientCode(params: TemplateParams): string {
  return `package com.remote.pccentre

import android.os.Bundle
import android.view.MotionEvent
import android.view.View
import android.widget.Button
import android.widget.EditText
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import kotlinx.coroutines.*
import java.io.PrintWriter
import java.net.Socket

/**
 * Android Remote Controller Main Activity
 * Implements a high-performance trackpad interface and Media buttons.
 * Transmits commands non-blockingly over local Wi-Fi TCP to Python PC Server.
 */
class MainActivity : AppCompatActivity() {

    private lateinit var ipInput: EditText
    private lateinit var portInput: EditText
    private lateinit var connectBtn: Button
    private lateinit var connectionStatusText: TextView
    private lateinit var touchpadView: View
    private lateinit var leftClickBtn: Button
    private lateinit var rightClickBtn: Button
    private lateinit var volUpBtn: Button
    private lateinit var volDownBtn: Button
    private lateinit var playPauseBtn: Button

    // Socket Connection State
    private var socket: Socket? = null
    private var writer: PrintWriter? = null
    private var isConnected = false
    private val scope = CoroutineScope(Dispatchers.Main + Job())

    // Touch Pad delta trackers
    private var lastTouchX = 0f
    private var lastTouchY = 0f
    private var touchDownTime = 0L
    private val tapTimeout = 200L // Threshold for clicks (ms)
    private var touchMoved = false
    private val sensitivity = ${params.sensitivity.toFixed(1)}f

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        // Initialize user interface components
        ipInput = findViewById(R.id.edit_text_ip)
        portInput = findViewById(R.id.edit_text_port)
        connectBtn = findViewById(R.id.btn_connect)
        connectionStatusText = findViewById(R.id.tv_status)
        touchpadView = findViewById(R.id.view_touchpad)
        leftClickBtn = findViewById(R.id.btn_left_click)
        rightClickBtn = findViewById(R.id.btn_right_click)
        volUpBtn = findViewById(R.id.btn_vol_up)
        volDownBtn = findViewById(R.id.btn_vol_down)
        playPauseBtn = findViewById(R.id.btn_play_pause)

        // Preset values matching code configurator
        ipInput.setText("${params.pcIp}")
        portInput.setText("${params.port}")

        // Bind Action Handlers
        connectBtn.setOnClickListener {
            if (!isConnected) {
                initiateSocketConnection()
            } else {
                terminateSocketConnection()
            }
        }

        setupTouchpadGestureListeners()
        setupMediaActionListeners()
    }

    /**
     * Establishes safe, non-blocking TCP Wi-Fi Connection using coroutines (Dispatchers.IO)
     */
    private fun initiateSocketConnection() {
        val ip = ipInput.text.toString().trim()
        val portStr = portInput.text.toString().trim()

        if (ip.isEmpty() || portStr.isEmpty()) {
            Toast.makeText(this, "Please fill in IP and Port specs", Toast.LENGTH_SHORT).show()
            return
        }

        val port = portStr.toIntOrNull() ?: ${params.port}
        connectionStatusText.text = "Disconnecting/Relinking..."
        connectBtn.isEnabled = false

        scope.launch {
            val success = withContext(Dispatchers.IO) {
                try {
                    // Connect with 4-second network timeout
                    socket = Socket(ip, port)
                    socket?.soTimeout = 4000
                    writer = PrintWriter(socket?.getOutputStream()?.bufferedWriter(), true)
                    isConnected = true
                    true
                } catch (e: Exception) {
                    e.printStackTrace()
                    false
                }
            }

            connectBtn.isEnabled = true
            if (success) {
                isConnected = true
                connectionStatusText.text = "CONNECTED to $ip:$port"
                connectionStatusText.setTextColor(resources.getColor(android.R.color.holo_green_dark))
                connectBtn.text = "Disconnect"
                ipInput.isEnabled = false
                portInput.isEnabled = false
                Toast.makeText(this@MainActivity, "Connected to Server!", Toast.LENGTH_SHORT).show()
            } else {
                isConnected = false
                connectionStatusText.text = "CONNECTION FAILED"
                connectionStatusText.setTextColor(resources.getColor(android.R.color.holo_red_dark))
                connectBtn.text = "Connect"
                Toast.makeText(this@MainActivity, "Could not reach PC. Check IP/Wi-Fi connection.", Toast.LENGTH_LONG).show()
            }
        }
    }

    /**
     * Terminate client connection gracefully
     */
    private fun terminateSocketConnection() {
        scope.launch {
            withContext(Dispatchers.IO) {
                try {
                    writer?.close()
                    socket?.close()
                } catch (e: Exception) {
                    e.printStackTrace()
                } finally {
                    writer = null
                    socket = null
                    isConnected = false
                }
            }
            connectionStatusText.text = "DISCONNECTED"
            connectionStatusText.setTextColor(resources.getColor(android.R.color.darker_gray))
            connectBtn.text = "Connect"
            ipInput.isEnabled = true
            portInput.isEnabled = true
        }
    }

    /**
     * Highly responsive drag / tap engine for touchpad behavior inside local Wi-Fi channel
     */
    private fun setupTouchpadGestureListeners() {
        touchpadView.setOnTouchListener { _, event ->
            if (!isConnected) {
                return@setOnTouchListener false
            }

            when (event.action) {
                MotionEvent.ACTION_DOWN -> {
                    lastTouchX = event.x
                    lastTouchY = event.y
                    touchDownTime = System.currentTimeMillis()
                    touchMoved = false
                    true
                }
                MotionEvent.ACTION_MOVE -> {
                    val deltaX = event.x - lastTouchX
                    val deltaY = event.y - lastTouchY

                    // Sensitivity scaling multipliers
                    val moveX = (deltaX * sensitivity).toInt()
                    val moveY = (deltaY * sensitivity).toInt()

                    if (moveX != 0 || moveY != 0) {
                        transmitCommand("MOUSE_MOVE:$moveX,$moveY")
                        lastTouchX = event.x
                        lastTouchY = event.y
                        touchMoved = true
                    }
                    true
                }
                MotionEvent.ACTION_UP -> {
                    val holdingDuration = System.currentTimeMillis() - touchDownTime
                    // Quick tap triggers LEFT click
                    if (holdingDuration < tapTimeout && !touchMoved) {
                        transmitCommand("LEFT_CLICK")
                    }
                    true
                }
                else -> false
            }
        }

        leftClickBtn.setOnClickListener {
            transmitCommand("LEFT_CLICK")
        }

        rightClickBtn.setOnClickListener {
            transmitCommand("RIGHT_CLICK")
        }
    }

    private fun setupMediaActionListeners() {
        volUpBtn.setOnClickListener {
            transmitCommand("VOLUME_UP")
        }

        volDownBtn.setOnClickListener {
            transmitCommand("VOLUME_DOWN")
        }

        playPauseBtn.setOnClickListener {
            transmitCommand("MEDIA_PLAY_PAUSE")
        }
    }

    /**
     * Dispatch package command string over TCP network socket on a background Dispatcher
     * Appends newline character as delimiter to prevent network framing delays.
     */
    private fun transmitCommand(command: String) {
        if (!isConnected || writer == null) return
        
        // Dispatch write payload to IO Coroutine thread in a non-blocking fashion
        scope.launch(Dispatchers.IO) {
            try {
                // Critical: Use print with trailing newline system delimiter
                writer?.print(command + "\\n")
                writer?.flush()
            } catch (e: java.lang.Exception) {
                // Connection lost handling
                e.printStackTrace()
                withContext(Dispatchers.Main) {
                    terminateSocketConnection()
                    Toast.makeText(this@MainActivity, "Socket disconnected/error occurred", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    override fun onDestroy() {
        super.onDestroy()
        terminateSocketConnection()
        scope.cancel() // Cancel all active coroutines safely
    }
}
`;
}

export function getAndroidManifest(): string {
  return `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="com.remote.pccentre">

    <!-- Essential internet capabilities to bridge connection over Wi-Fi -->
    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.ACCESS_WIFI_STATE" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="Wi-Fi PC Remote"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@style/Theme.AppCompat.Light.DarkActionBar">
        
        <activity
            android:name=".MainActivity"
            android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>

</manifest>
`;
}

export function getAndroidLayoutXml(): string {
  return `<!-- activity_main.xml -->
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:orientation="vertical"
    android:padding="16dp"
    android:background="#F9FAFB">

    <!-- IP & Port Connection Area -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="horizontal"
        android:gravity="center_vertical"
        android:layout_marginBottom="12dp">

        <EditText
            android:id="@+id/edit_text_ip"
            android:layout_width="0dp"
            android:layout_weight="2"
            android:layout_height="wrap_content"
            android:hint="PC IP e.g. 192.168.1.100"
            android:inputType="phone"
            android:textSize="14sp" />

        <EditText
            android:id="@+id/edit_text_port"
            android:layout_width="0dp"
            android:layout_weight="1"
            android:layout_height="wrap_content"
            android:hint="8080"
            android:inputType="number"
            android:textSize="14sp"
            android:layout_marginStart="8dp" />

        <Button
            android:id="@+id/btn_connect"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Connect"
            android:layout_marginStart="8dp" />
    </LinearLayout>

    <!-- State Indicator -->
    <TextView
        android:id="@+id/tv_status"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:text="STATUS: DISCONNECTED"
        android:textAlignment="center"
        android:textColor="#374151"
        android:fontFamily="sans-serif-medium"
        android:layout_marginBottom="16dp" />

    <!-- Interactive Trackpad View -->
    <View
        android:id="@+id/view_touchpad"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:layout_weight="1"
        android:background="#EEF2F6"
        android:elevation="2dp"
        android:layout_marginBottom="16dp" />

    <!-- Mouse Buttons Layout -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="horizontal"
        android:layout_marginBottom="16dp">

        <Button
            android:id="@+id/btn_left_click"
            android:layout_width="0dp"
            android:layout_weight="1"
            android:layout_height="52dp"
            android:text="Left Click"
            android:backgroundTint="#2563EB"
            android:layout_marginEnd="6dp" />

        <Button
            android:id="@+id/btn_right_click"
            android:layout_width="0dp"
            android:layout_weight="1"
            android:layout_height="52dp"
            android:text="Right Click"
            android:backgroundTint="#4B5563"
            android:layout_marginStart="6dp" />
    </LinearLayout>

    <TextView
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:text="PC Media Command center"
        android:textColor="#6B7280"
        android:textSize="11sp"
        android:textAlignment="center"
        android:textAllCaps="true"
        android:layout_marginBottom="6dp" />

    <!-- Media Controls -->
    <LinearLayout
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:orientation="horizontal">

        <Button
            android:id="@+id/btn_vol_down"
            android:layout_width="0dp"
            android:layout_weight="1"
            android:layout_height="48dp"
            android:text="Vol -"
            android:backgroundTint="#EF4444"
            android:textColor="#FFFFFF"
            android:layout_marginEnd="4dp" />

        <Button
            android:id="@+id/btn_play_pause"
            android:layout_width="0dp"
            android:layout_weight="1"
            android:layout_height="48dp"
            android:text="Play/Pause"
            android:backgroundTint="#10B981"
            android:textColor="#FFFFFF"
            android:layout_marginEnd="4dp"
            android:layout_marginStart="4dp" />

        <Button
            android:id="@+id/btn_vol_up"
            android:layout_width="0dp"
            android:layout_weight="1"
            android:layout_height="48dp"
            android:text="Vol +"
            android:backgroundTint="#EF4444"
            android:textColor="#FFFFFF"
            android:layout_marginStart="4dp" />
    </LinearLayout>

</LinearLayout>
`;
}
