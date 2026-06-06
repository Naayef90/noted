package com.voicenotes.app.widgets

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews

class NotesWidgetProvider : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            val views = createWidget(context)
            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }

    private fun createWidget(context: Context): RemoteViews {
        val views = RemoteViews(context.packageName, R.layout.widget_notes)

        // Top zone - opens Main Notes Screen
        val homeIntent = Intent(Intent.ACTION_VIEW)
        homeIntent.data = android.net.Uri.parse("voicenotes://home")
        homeIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        val homePendingIntent = PendingIntent.getActivity(
            context, 0, homeIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widget_top_zone, homePendingIntent)

        // Bottom zone - opens Recording Screen
        val recordIntent = Intent(Intent.ACTION_VIEW)
        recordIntent.data = android.net.Uri.parse("voicenotes://record")
        recordIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        val recordPendingIntent = PendingIntent.getActivity(
            context, 1, recordIntent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widget_bottom_zone, recordPendingIntent)

        return views
    }
}

class NotesWidget1x1Provider : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        for (appWidgetId in appWidgetIds) {
            val views = RemoteViews(context.packageName, R.layout.widget_notes_1x1)

            // Full surface opens Recording Screen
            val recordIntent = Intent(Intent.ACTION_VIEW)
            recordIntent.data = android.net.Uri.parse("voicenotes://record")
            recordIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            val recordPendingIntent = PendingIntent.getActivity(
                context, 0, recordIntent,
                PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
            )
            views.setOnClickPendingIntent(R.id.widget_1x1_container, recordPendingIntent)

            appWidgetManager.updateAppWidget(appWidgetId, views)
        }
    }
}
