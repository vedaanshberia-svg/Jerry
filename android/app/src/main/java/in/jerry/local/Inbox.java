package in.jerry.local;
import android.service.notification.NotificationListenerService;
import android.service.notification.StatusBarNotification;

public final class Inbox extends NotificationListenerService {
    private static volatile Inbox connected;
    public void onListenerConnected(){connected=this;}
    public void onListenerDisconnected(){connected=null;}
    public void onDestroy(){if(connected==this) connected=null;super.onDestroy();}
    static boolean ready(){return connected!=null;}
    static StatusBarNotification[] current(){
        Inbox service=connected;
        if(service!=null) try {
            StatusBarNotification[] active=service.getActiveNotifications();
            if(active!=null)return active;
        }catch(RuntimeException ignored){}
        return new StatusBarNotification[0];
    }
}
