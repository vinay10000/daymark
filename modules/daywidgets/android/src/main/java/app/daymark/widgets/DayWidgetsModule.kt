package app.daymark.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.graphics.*
import android.net.Uri
import android.view.View
import android.widget.RemoteViews
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

private fun today() = SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())
private fun prefs(c:Context) = c.getSharedPreferences("daymark.widgets.v2",Context.MODE_PRIVATE)
private fun events(c:Context) = JSONArray(prefs(c).getString("events","[]") ?: "[]")
private fun snapshot(c:Context) = JSONObject(prefs(c).getString("data","{}") ?: "{}")
private fun rows(data:JSONObject,kind:String):List<JSONObject>{
  val a=data.optJSONArray(kind) ?: return emptyList()
  return List(a.length()){a.getJSONObject(it)}
}
private fun overlay(data:JSONObject,e:JSONObject){
  if(e.optString("day")!=data.optString("day"))return
  val item=rows(data,e.getString("kind")).firstOrNull{it.getString("id")==e.getString("id")} ?: return
  item.put("done",e.getBoolean("done")).put("value",e.getDouble("value"))
  if(item.has("week")){
    val i=item.getInt("index")
    item.getJSONArray("week").put(i,e.getDouble("value"))
    item.getJSONArray("cells").put(119+i,if(e.getBoolean("done"))1 else 0)
    val hit=e.getBoolean("done")
    if(item.has("streakOn"))item.put("streak",item.getInt(if(hit)"streakOn" else "streakOff"))
    else if(item.optInt("weekly",7)==7)item.put("streak",item.getInt("previous")+if(hit)1 else 0)
  }
  if(item.has("days"))item.put("days",item.getString("days").dropLast(1)+if(e.getBoolean("done"))"●" else "○")
}
private val guard=Any()
private fun refreshAll(c:Context){
  val manager=AppWidgetManager.getInstance(c)
  for(p in listOf(PlanWidget(),HabitWidget(),SingleWidget(),ProgressWidget(),CardWidget())){
    p.onUpdate(c,manager,manager.getAppWidgetIds(ComponentName(c,p.javaClass)))
  }
}
private fun pretty(n:Double)=java.math.BigDecimal.valueOf(n).setScale(3,java.math.RoundingMode.HALF_UP).stripTrailingZeros().toPlainString()
open class PlanWidget:AppWidgetProvider(){
  private val chart get()=this is ProgressWidget || this is CardWidget
  private val single get()=this is SingleWidget || chart
  private fun items(data:JSONObject)=rows(data,kind).let { all ->
    if(!chart)all else all.filter { it.has("week") && ((it.optString("type") in listOf("Measure","Time")) == (this is ProgressWidget)) }
  }
  private val kind get()=if(this is HabitWidget||single)"habits" else "plan"
  private fun page(c:Context,id:Int,list:List<JSONObject>):Int{
    val p=prefs(c)
    if(single)return list.indexOfFirst{it.optString("id")==p.getString("item$id",null)}.coerceAtLeast(0)
    return p.getInt("page$id",0).coerceIn(0,((list.size-1)/3).coerceAtLeast(0))
  }
  override fun onDeleted(context:Context,ids:IntArray){
    val edit=prefs(context).edit()
    ids.forEach{edit.remove("page$it").remove("item$it").remove("theme$it")}
    edit.apply()
  }
  override fun onReceive(context:Context,intent:Intent){
    if(intent.action!="daymark.widget.ACTION"){super.onReceive(context,intent);return}
    synchronized(guard){
      val p=prefs(context)
      val id=intent.getIntExtra("widget",-1)
      val data=snapshot(context)
      val list=items(data)
      val action=intent.getStringExtra("op")
      val edit=p.edit()
      if(action=="theme")edit.putInt("theme$id",(p.getInt("theme$id",0)+1)%3)
      else if(!data.optBoolean("hidden")&&list.isNotEmpty()&&data.optString("day")==today()&&intent.getStringExtra("day")==today()){
        if(action=="prev"||action=="next"){
          val count=if(single)list.size else (list.size+2)/3
          val index=(page(context,id,list)+count+(if(action=="prev")-1 else 1))%count
          if(single)edit.putString("item$id",list[index].getString("id")) else edit.putInt("page$id",index)
        }else{
          val item=list.firstOrNull{it.getString("id")==intent.getStringExtra("target")} ?: return
          if(item.optBoolean("running"))return
          val goal=item.optDouble("goal",1.0)
          val amount=when(action){
            "reset"->0.0
            "plus"->item.optDouble("value",0.0)+(if(item.optString("type")=="Time")60.0 else 1.0)
            "minus"->(item.optDouble("value",0.0)-(if(item.optString("type")=="Time")60.0 else 1.0)).coerceAtLeast(0.0)
            "toggle"->if(item.optBoolean("done"))0.0 else goal
            else->return
          }
          val seq=maxOf(System.currentTimeMillis(),p.getLong("last",0L)+1)
          val e=JSONObject().put("id",item.getString("id")).put("seq",seq).put("day",today()).put("kind",kind).put("value",amount).put("done",amount>=goal)
          overlay(data,e)
          edit.putLong("last",seq).putString("events",events(context).put(e).toString()).putString("data",data.toString())
        }
      }
      edit.commit()
      refreshAll(context)
    }
  }
  override fun onAppWidgetOptionsChanged(c:Context,m:AppWidgetManager,id:Int,options:android.os.Bundle){
    onUpdate(c,m,intArrayOf(id))
  }
  override fun onUpdate(context:Context,manager:AppWidgetManager,ids:IntArray){
    if(ids.isEmpty())return
    synchronized(guard){
      val p=prefs(context)
      val data=snapshot(context)
      val list=items(data)
      val hidden=data.optBoolean("hidden")
      val valid=data.optString("day")==today()&&!hidden
      val ready=valid&&list.isNotEmpty()
      val count=if(single)list.size else (list.size+2)/3
      val paging=ready&&count>1
      for(id in ids){
        val v=RemoteViews(context.packageName,R.layout.daymark_widget)
        val mode=p.getInt("theme$id",0)
        val dark=if(mode==0)p.getBoolean("dark",true) else mode==1
        val fg=Color.parseColor(if(dark)"#F6F9F8" else "#0B3038")
        val muted=Color.parseColor(if(dark)"#B4CDD5" else "#536874")
        val green=Color.parseColor(if(dark)"#92E9AE" else "#16764B")
        val emptyCircle=if(dark)R.drawable.dm_empty_dark else R.drawable.dm_empty_light
        val index=page(context,id,list)
        val options=manager.getAppWidgetOptions(id)
        val width=options.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH,320).coerceIn(230,510)
        val height=options.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT,168).coerceIn(135,335)
        v.setInt(R.id.daymark_root,"setBackgroundResource",if(dark)R.drawable.dm_night else R.drawable.dm_paper)
        val launch=context.packageManager.getLaunchIntentForPackage(context.packageName) ?: continue
        val open=PendingIntent.getActivity(context,id,launch,PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        fun bind(view:Int,op:String,target:String=""){
          val msg=Intent(context,javaClass).setAction("daymark.widget.ACTION").setData(Uri.parse("daymark://action/$id/$view/$op/"+Uri.encode(target)))
            .putExtra("widget",id).putExtra("op",op).putExtra("target",target).putExtra("day",data.optString("day"))
          v.setOnClickPendingIntent(view,PendingIntent.getBroadcast(context,view,msg,PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE))
        }

        fun visible(view:Int,show:Boolean)=v.setViewVisibility(view,if(show)View.VISIBLE else View.GONE)
        fun label(view:Int,text:CharSequence,color:Int=fg){
          v.setTextColor(view,color)
          v.setTextViewText(view,text)
        }
        val panel=single&&ready
        visible(R.id.list,!single&&ready)
        visible(R.id.empty,!ready)
        visible(R.id.graph,panel)
        visible(R.id.hills,!panel)
        visible(R.id.badge,panel)
        visible(R.id.summary,panel)
        visible(R.id.pager,paging)
        visible(R.id.add,panel)
        visible(R.id.reset,false)
        for(view in listOf(R.id.heading,R.id.empty,R.id.graph,R.id.page))v.setOnClickPendingIntent(view,open)
        for(view in listOf(R.id.hills,R.id.badge)){
          bind(view,"theme")
          v.setContentDescription(view,"Theme: "+listOf("automatic","dark","light")[mode]+". Tap to change.")
        }
        v.setImageViewResource(R.id.hills,if(dark)R.drawable.dm_hills_dark else R.drawable.dm_hills_light)
        bind(R.id.prev,"prev")
        bind(R.id.next,"next")
        label(R.id.prev,"‹",muted)
        label(R.id.next,"›",muted)
        v.setContentDescription(R.id.prev,if(single)"Previous habit" else "Previous page")
        v.setContentDescription(R.id.next,if(single)"Next habit" else "Next page")
        label(R.id.page,if(paging)(index+1).toString()+"  /  "+count else "",muted)
        val heading=when(this){
          is CardWidget->"Habit card"
          is ProgressWidget->"Habit progress"
          is SingleWidget->"My habit"
          is HabitWidget->"Habits"
          else->"Today’s plan"
        }
        label(R.id.daymark_title,heading)
        label(R.id.summary,"",muted)
        if(!panel)v.setImageViewBitmap(R.id.graph,null)
        label(R.id.empty,when{
          hidden->"Open Daymark to unlock your planner."
          !valid->"Open Daymark to refresh today’s entries."
          ready->""
          this is ProgressWidget->"Add a measured or timed habit in Daymark."
          this is CardWidget->"Add a check or quit habit in Daymark."
          kind=="plan"->"No tasks yet. Tap to plan your day."
          else->"Tap to create your first habit."
        },muted)
        v.setTextViewTextSize(R.id.daymark_title,android.util.TypedValue.COMPLEX_UNIT_SP,if(width<285)14f else 17f)
        if(ready&&!single){
          val title=android.text.SpannableString(heading+"   "+list.count{it.optBoolean("done")}+"/"+list.size)
          title.setSpan(android.text.style.ForegroundColorSpan(green),heading.length,title.length,33)
          title.setSpan(android.text.style.RelativeSizeSpan(0.82f),heading.length,title.length,33)
          label(R.id.daymark_title,title)
        }
        val entries=intArrayOf(R.id.entry0,R.id.entry1,R.id.entry2)
        val times=intArrayOf(R.id.time0,R.id.time1,R.id.time2)
        val names=intArrayOf(R.id.name0,R.id.name1,R.id.name2)
        val checks=intArrayOf(R.id.check0,R.id.check1,R.id.check2)
        val dots=intArrayOf(R.id.dot0,R.id.dot1,R.id.dot2)
        val pageItems=if(!single&&ready)list.drop(index*3).take(3) else emptyList()
        for(i in entries.indices){
          val item=pageItems.getOrNull(i)
          val view=entries[i]
          v.setViewVisibility(view,if(item==null)View.INVISIBLE else View.VISIBLE)
          label(names[i],"")
          label(times[i],"")
          v.setContentDescription(view,"")
          v.setOnClickPendingIntent(view,open)
          if(item==null)continue
          val done=item.optBoolean("done")
          val name=item.optString("name",item.getString("title").substringAfterLast('\n'))
          val time=item.optString("time")
          val measured=item.optString("type") in listOf("Measure","Time")
          val detail=when{
            kind=="plan"&&time.isNotEmpty()->{
              val end=item.getString("title").substringBefore("  ·").substringAfter(" – ","")
              if(end.isNotEmpty()&&height>=(if(paging)194 else 165)&&width>=280)time+"\n"+end else time
            }
            kind=="plan"->"Anytime"
            measured->pretty(item.getDouble("value"))+"/"+pretty(item.getDouble("goal"))
            else->item.optInt("streak").toString()+if(item.optInt("weekly",7)<7)" wk" else " d"
          }
          label(times[i],detail,if(done)muted else fg)
          val duration=if(kind=="plan"&&width>=330&&time.isNotEmpty()&&item.has("duration"))"  ·  "+item.getInt("duration")+"m" else ""
          val caption=android.text.SpannableString(name+duration)
          if(duration.isNotEmpty()){
            caption.setSpan(android.text.style.ForegroundColorSpan(muted),name.length,caption.length,33)
            caption.setSpan(android.text.style.RelativeSizeSpan(0.8f),name.length,caption.length,33)
          }
          if(done&&caption.isNotEmpty())caption.setSpan(android.text.style.StrikethroughSpan(),0,name.length,33)
          label(names[i],caption,if(done)muted else fg)
          v.setImageViewResource(checks[i],if(done)R.drawable.dm_checked else emptyCircle)
          val dot=when{
            pageItems.size==1->if(done)R.drawable.dm_dot_solo1 else R.drawable.dm_dot_solo0
            i==0->if(done)R.drawable.dm_dot_top1 else R.drawable.dm_dot_top0
            i==pageItems.lastIndex->if(done)R.drawable.dm_dot_end1 else R.drawable.dm_dot_end0
            else->if(done)R.drawable.dm_dot_mid1 else R.drawable.dm_dot_mid0
          }
          v.setImageViewResource(dots[i],dot)
          v.setContentDescription(view,(if(done)"Reopen " else "Complete ")+item.getString("title")+", "+detail)
          if(!item.optBoolean("running"))bind(view,"toggle",item.getString("id"))
        }
        if(panel){
          val h=list[index]
          val measured=h.optString("type") in listOf("Measure","Time")
          val unit=h.optString("unit")
          val done=h.optBoolean("done")
          val running=h.optBoolean("running")
          val target=h.getString("id")
          val week=h.getJSONArray("week")
          val total=(0..6).sumOf{week.getDouble(it)}
          val text=if(measured){
            pretty(h.getDouble("value"))+" / "+pretty(h.getDouble("goal"))+" "+unit+" · "+pretty(total)+" this week"
          }else{
            h.optInt("streak").toString()+(if(h.optInt("weekly",7)<7)" week streak" else " day streak")
          }
          label(R.id.daymark_title,h.getString("title"))
          label(R.id.summary,text,muted)
          v.setImageViewResource(R.id.badge,when{
            measured&&dark->R.drawable.dm_drop_dark
            measured->R.drawable.dm_drop_light
            dark->R.drawable.dm_sun_dark
            else->R.drawable.dm_sun_light
          })
          visible(R.id.reset,measured&&!running)
          val minus=this is SingleWidget
          v.setImageViewResource(R.id.reset,if(minus)R.drawable.dm_minus else if(dark)R.drawable.dm_reset_dark else R.drawable.dm_reset_light)
          bind(R.id.reset,if(minus)"minus" else "reset",target)
          v.setContentDescription(R.id.reset,if(minus)"Subtract one increment" else "Reset today")
          v.setImageViewResource(R.id.add,when{
            running->R.drawable.dm_open
            measured->R.drawable.dm_plus
            done->R.drawable.dm_checked
            else->emptyCircle
          })
          v.setContentDescription(R.id.add,when{
            running->"Open stopwatch"
            h.optString("type")=="Time"->"Add one minute"
            measured->"Add one "+unit
            done->"Reopen "+h.getString("title")
            else->"Complete "+h.getString("title")
          })
          if(running)v.setOnClickPendingIntent(R.id.add,open)
          else bind(R.id.add,if(measured)"plus" else "toggle",target)
          val graphHeight=(height-78-(if(paging)28 else 0)).coerceIn(50,144)
          v.setImageViewBitmap(R.id.graph,habitGraph(h,measured,dark,fg,(width-30)*2,graphHeight*2))
          v.setContentDescription(R.id.graph,if(measured)text+". "+(0..h.getInt("index")).joinToString { i->
            h.getJSONArray("dates").getString(i)+": "+pretty(week.getDouble(i))
          } else "$text, last 18 weeks")
        }
        manager.updateAppWidget(id,v)
      }
    }
  }
}
class HabitWidget:PlanWidget()
class SingleWidget:PlanWidget()
class ProgressWidget:PlanWidget()
class CardWidget:PlanWidget()

private fun habitGraph(h:JSONObject,measured:Boolean,dark:Boolean,fg:Int,width:Int,height:Int):Bitmap{
  val bmp=Bitmap.createBitmap(width,height,Bitmap.Config.ARGB_8888)
  val c=Canvas(bmp)
  val p=Paint(Paint.ANTI_ALIAS_FLAG).apply { textAlign=Paint.Align.CENTER }
  val index=h.getInt("index")
  if(measured){
    val week=h.getJSONArray("week")
    val peak=maxOf(h.getDouble("goal"),(0..6).maxOf{week.getDouble(it)},0.001)
    val step=width/7f
    val baseline=height-35f
    p.color=Color.parseColor(if(dark)"#486370" else "#CFDAD9")
    c.drawRect(0f,baseline,width.toFloat(),baseline+1.6f,p)
    for(i in 0..6){
      val x=step*(i+.5f)
      val value=week.getDouble(i)
      val top=baseline-(baseline-6f)*(value/peak).toFloat()
      val half=step*.325f
      val radius=minOf(11f,half*.45f)
      if(i<=index&&value>0){
        p.color=Color.parseColor(if(i==index)"#1998ED" else if(dark)"#65BBF8" else "#72C0F1")
        c.drawRoundRect(x-half,top,x+half,baseline,radius,radius,p)
        if(baseline-top>28f){
          p.color=Color.parseColor("#062A43")
          p.textSize=19f
          val label=pretty(value)
          if(p.measureText(label)<2*half-4)c.drawText(label,x,(top+baseline)/2f+6f,p)
        }
      }
      if(i==index){
        p.color=Color.parseColor(if(dark)"#1F5982" else "#C2E7FC")
        c.drawRoundRect(x-24f,baseline+5f,x+24f,height.toFloat(),14f,14f,p)
      }
      p.color=fg
      if(i>index)p.alpha=142
      p.textSize=21f
      val day=h.optJSONArray("weekdays")?.optString(i)?:h.getJSONArray("dates").getString(i)
      c.drawText(day,x,height-7f,p)
    }
  }else{
    val cells=h.getJSONArray("cells")
    val dx=width/18f
    val dy=height/7f
    val gap=minOf(3f,dy*.1f)
    val radius=minOf(6f,dy*.24f)
    for(i in 0..125){
      val x=i/7*dx
      val y=i%7*dy
      val hit=cells.getInt(i)>0
      p.color=Color.parseColor(when{
        hit&&dark->"#62D693"
        hit->"#38985D"
        dark->"#24493F"
        else->"#D9EAD4"
      })
      if(i>119+index)p.alpha=75
      c.drawRoundRect(x+gap,y+gap,x+dx-gap,y+dy-gap,radius,radius,p)
      if(i==119+index){
        p.style=Paint.Style.STROKE
        p.strokeWidth=2f
        p.color=Color.parseColor(if(dark)"#ACF7C1" else "#176743")
        c.drawRoundRect(x+gap,y+gap,x+dx-gap,y+dy-gap,radius,radius,p)
        p.style=Paint.Style.FILL
      }
    }
  }
  return bmp
}

class DayWidgetsModule:Module(){
  override fun definition()=ModuleDefinition{
    Name("DayWidgets")
    Function("alarmReady"){AlarmTools.ready(requireNotNull(appContext.reactContext))}
    Function("alarmAccess"){AlarmTools.settings(requireNotNull(appContext.reactContext))}
    AsyncFunction("calendarEvents"){start:Double,end:Double->
      readDayEvents(requireNotNull(appContext.reactContext),start.toLong(),end.toLong())
    }
    AsyncFunction("alarms"){data:String->AlarmTools.schedule(requireNotNull(appContext.reactContext),data)}
    Function("pending"){prefs(requireNotNull(appContext.reactContext)).getString("events","[]") ?: "[]"}
    AsyncFunction("publish"){json:String,dark:Boolean,ack:Double->
      val c=requireNotNull(appContext.reactContext)
      synchronized(guard){
        val old=events(c)
        val remaining=JSONArray()
        val data=JSONObject(json)
        for(i in 0 until old.length()){
          val e=old.getJSONObject(i)
          if(e.getLong("seq")>ack.toLong()){remaining.put(e);overlay(data,e)}
        }
        prefs(c).edit().putString("data",data.toString()).putString("events",remaining.toString()).putBoolean("dark",dark).commit()
        refreshAll(c)
      }
    }
  }
}
