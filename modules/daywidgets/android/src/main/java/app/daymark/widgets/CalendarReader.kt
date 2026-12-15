package app.daymark.widgets

import android.content.ContentUris
import android.content.Context
import android.provider.CalendarContract.Instances
import org.json.JSONArray
import org.json.JSONObject

// Query expanded occurrences only for the day selected by the user.
internal fun readDayEvents(context: Context, start: Long, end: Long): String {
    require(end > start && end - start <= 26 * 3600000L)
    val uri = Instances.CONTENT_URI.buildUpon().apply {
        ContentUris.appendId(this, start)
        ContentUris.appendId(this, end)
    }.build()
    val fields = arrayOf(Instances.TITLE, Instances.BEGIN, Instances.END, Instances.ALL_DAY)
    val result = JSONArray()
    context.contentResolver.query(
        uri, fields, "${Instances.VISIBLE} = 1", null, Instances.BEGIN + " ASC"
    )?.use { cursor ->
        while (cursor.moveToNext()) {
            val from = cursor.getLong(1)
            val until = cursor.getLong(2)
            val allDay = cursor.getInt(3) == 1
            val dayStart = if (allDay) start + java.util.TimeZone.getDefault().getOffset(start) else start
            val dayEnd = if (allDay) dayStart + 86400000L else end
            if (from >= dayEnd || until <= dayStart) continue
            result.put(JSONObject()
                .put("title", cursor.getString(0) ?: "Calendar event")
                .put("startDate", from)
                .put("endDate", until)
                .put("allDay", allDay))
        }
    }
    return result.toString()
}
