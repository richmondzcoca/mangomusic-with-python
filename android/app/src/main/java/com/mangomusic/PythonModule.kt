package com.mangomusic

import com.facebook.react.bridge.*
import com.chaquo.python.Python
import com.chaquo.python.android.AndroidPlatform

class PythonModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return "PythonModule"
    }

    @ReactMethod
    fun getInfo(url: String, promise: Promise) {
        try {
            if (!Python.isStarted()) {
                Python.start(AndroidPlatform(reactApplicationContext))
            }

            val py = Python.getInstance()
            val module = py.getModule("yt-dlp")
            val result = module.callAttr("get_url", url).toString()

            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("PYTHON_ERROR", "Error calling Python code", e)
        }
    }

    @ReactMethod
    fun startFlask(promise: Promise) {
        try {
            if (!Python.isStarted()) {
                Python.start(AndroidPlatform(reactApplicationContext))
            }

            val py = Python.getInstance()
            val flaskServer = py.getModule("flask_server")

            flaskServer.callAttr("start_server")

            promise.resolve("Flask server started at http://127.0.0.1:5000")
        } catch (e: Exception) {
            promise.reject("FLASK_ERROR", "Failed to start Flask server", e)
        }
    }
}