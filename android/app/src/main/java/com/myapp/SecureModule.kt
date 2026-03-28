package com.myapp

import android.view.WindowManager
import com.facebook.react.bridge.*

class SecureModule(private val reactContext: ReactApplicationContext) :
  ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String {
    return "SecureScreen"
  }

  @ReactMethod
  fun enable() {
    val activity = reactContext.currentActivity ?: return

    activity.runOnUiThread {
      activity.window.setFlags(
        WindowManager.LayoutParams.FLAG_SECURE,
        WindowManager.LayoutParams.FLAG_SECURE
      )
    }
  }

  @ReactMethod
  fun disable() {
    val activity = reactContext.currentActivity ?: return

    activity.runOnUiThread {
      activity.window.clearFlags(
        WindowManager.LayoutParams.FLAG_SECURE
      )
    }
  }
}