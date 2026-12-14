package app.daymark.widgets

import android.app.*
import android.content.*
import android.graphics.Color
import android.media.*
import android.net.Uri
import android.os.*
import android.provider.Settings
import android.widget.*
import org.json.JSONObject

private const val FLAGS=PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT
object AlarmTools {
  fun ready(c:Context)=Build.VERSION.SDK_INT<31 || c.getSystemService(AlarmManager::class.java)!!.canScheduleExactAlarms()
  fun settings(c:Context,screen:Boolean){
    val action=when{
      screen&&Build.VERSION.SDK_INT>=34->"android.settings.MANAGE_APP_USE_FULL_SCREEN_INTENT"
      !screen&&Build.VERSION.SDK_INT>=31->Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM
      else->Settings.ACTION_APPLICATION_DETAILS_SETTINGS
    }
    val intent=Intent(action,Uri.parse("package:"+c.packageName)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
    if(intent.resolveActivity(c.packageManager)!=null)c.startActivity(intent)
  }
  fun plan(c:Context,id:Int,at:Long,payload:String){
    val manager=c.getSystemService(AlarmManager::class.java)!!
    val intent=Intent(c,RingService::class.java).setAction("ring").putExtra("data",payload)
    val event=PendingIntent.getForegroundService(c,id,intent,FLAGS)
    if(at<=System.currentTimeMillis()||!ready(c)){manager.cancel(event);return}
    val open=c.packageManager.getLaunchIntentForPackage(c.packageName) ?: return
    manager.setAlarmClock(AlarmManager.AlarmClockInfo(at,PendingIntent.getActivity(c,10,open,FLAGS)),event)
  }
  @Synchronized fun schedule(c:Context,raw:String){
    val prefs=c.getSharedPreferences("daymark.rings",0)
    val data=JSONObject(raw)
    val items=data.getJSONArray("events")
    if(data.optBoolean("test")){plan(c,999,System.currentTimeMillis()+5000,data.toString());return}
    for(i in 0 until maxOf(prefs.getInt("size",0),items.length())){
      val e=items.optJSONObject(i)
      plan(c,i,e?.optLong("at")?:0L,data.getJSONObject("options").put("title",e?.optString("title")?:"Daymark").toString())
    }
    prefs.edit().putInt("size",items.length()).putString("raw",raw).apply()
  }
}
class AlarmBoot:BroadcastReceiver(){
 override fun onReceive(c:Context,intent:Intent){
   c.getSharedPreferences("daymark.rings",0).getString("raw",null)?.let{AlarmTools.schedule(c,it)}
 }
}
class RingService:Service(){
 private var player:MediaPlayer?=null
 private val handler=Handler(Looper.getMainLooper())
 private var payload="{}"
 private val vibrator get()=getSystemService(VIBRATOR_SERVICE) as Vibrator
 override fun onBind(intent:Intent?)=null
 private fun clear(){
   handler.removeCallbacksAndMessages(null)
   player?.release()
   player=null
   vibrator.cancel()
 }
 override fun onDestroy(){clear();sendBroadcast(Intent("daymark.ring.END").setPackage(packageName));super.onDestroy()}
 override fun onStartCommand(intent:Intent?,flags:Int,startId:Int):Int {
   if(intent?.action!="ring"){
     if(intent?.action=="snooze")AlarmTools.plan(this,1000,System.currentTimeMillis()+JSONObject(payload).optInt("snooze",10)*60000L,payload)
     stopSelf()
     return START_NOT_STICKY
   }
   clear()
   payload=intent.getStringExtra("data")?:"{}"
   val options=JSONObject(payload)
   val nm=getSystemService(NotificationManager::class.java)!!
   nm.createNotificationChannel(NotificationChannel("ringing","Daymark alarms",NotificationManager.IMPORTANCE_HIGH).apply{setSound(null,null)})
   val screen=PendingIntent.getActivity(this,0,Intent(this,RingActivity::class.java).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK),FLAGS)
   fun action(s:String)=PendingIntent.getService(this,1,Intent(this,RingService::class.java).setAction(s),FLAGS)
   val notification=Notification.Builder(this,"ringing").setSmallIcon(android.R.drawable.ic_lock_idle_alarm)
     .setContentTitle(options.optString("title","Daymark")).setCategory(Notification.CATEGORY_ALARM)
     .setContentIntent(screen).setOngoing(true).setVisibility(Notification.VISIBILITY_PRIVATE)
     .addAction(android.R.drawable.ic_media_pause,"Snooze",action("snooze"))
     .addAction(android.R.drawable.ic_delete,"Stop",action("stop"))
   if(Build.VERSION.SDK_INT<34||nm.canUseFullScreenIntent())notification.setFullScreenIntent(screen,true)
   startForeground(417,notification.build())
   val timeout=options.optInt("ring",5).coerceIn(1,30)*60000L
   handler.postDelayed({stopSelf()},timeout)
   if(options.optBoolean("vibrate",true))vibrator.vibrate(VibrationEffect.createWaveform(longArrayOf(0,500,800),0))
   val tones=listOf(R.raw.dm_tone0,R.raw.dm_tone1,R.raw.dm_tone2,R.raw.dm_tone3,R.raw.dm_tone4,R.raw.dm_tone5)
   val tone=tones[options.optInt("tone",0).coerceIn(0,5)]
   val volume=options.optDouble("volume",1.0).coerceIn(0.0,1.0).toFloat()
   val ramp=options.optBoolean("ramp")
   player=MediaPlayer().apply{
     setWakeMode(this@RingService,PowerManager.PARTIAL_WAKE_LOCK)
     setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).build())
     setDataSource(this@RingService,Uri.parse("android.resource://"+packageName+"/"+tone))
     isLooping=true
     prepare()
     setVolume(if(ramp)0.05f*volume else volume,if(ramp)0.05f*volume else volume)
     start()
   }
   if(ramp)for(i in 1..20)handler.postDelayed({player?.setVolume(i*volume/20,i*volume/20)},i*1000L)
   return START_NOT_STICKY
 }
}
class RingActivity:Activity(){
 private val end=object:BroadcastReceiver(){override fun onReceive(c:Context,i:Intent){finish()}}
 override fun onCreate(state:Bundle?){
   super.onCreate(state)
   if(Build.VERSION.SDK_INT>=33)registerReceiver(end,IntentFilter("daymark.ring.END"),Context.RECEIVER_NOT_EXPORTED)
   else registerReceiver(end,IntentFilter("daymark.ring.END"))
   val box=LinearLayout(this).apply{
     orientation=LinearLayout.VERTICAL
     gravity=android.view.Gravity.CENTER
     setBackgroundColor(Color.parseColor("#102933"))
     setPadding(60,60,60,60)
   }
   box.addView(TextView(this).apply{text="Daymark alarm";textSize=30f;setTextColor(Color.WHITE)})
   for(op in listOf("Stop","Snooze"))box.addView(Button(this).apply{
     text=op
     setOnClickListener{startService(Intent(this@RingActivity,RingService::class.java).setAction(op.lowercase()));finish()}
   })
   setContentView(box)
 }
 override fun onDestroy(){unregisterReceiver(end);super.onDestroy()}
}

