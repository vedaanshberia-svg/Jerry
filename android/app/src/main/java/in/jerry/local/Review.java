package in.jerry.local;
import android.app.*;
import android.content.Intent;
import android.os.*;
import android.provider.Settings;
import android.service.notification.StatusBarNotification;
import android.view.*;
import android.widget.*;
import java.util.*;
import java.util.regex.Pattern;

public final class Review extends Activity {
    private LinearLayout list;
    private AlertDialog current;
    private int epoch;
    private static final Pattern secret=Pattern.compile("(?i)\\b(otp|password|verification|security code|login code|passcode|pin|cvv|one.time)\\b|(?<!\\d)\\d(?:[ -]?\\d){3,7}(?!\\d)");
    private static final Pattern suspicious=Pattern.compile("(?i)https?://|www\\.|\\b(urgent|kyc|refund|fee|prize|payment|transfer|upi)\\b|[\\u202a-\\u202e\\u2066-\\u2069]");
    @Override protected void onCreate(Bundle state){
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        ScrollView scroll=new ScrollView(this);
        list=new LinearLayout(this);
        list.setOrientation(LinearLayout.VERTICAL);
        list.setPadding(40,90,40,90);
        scroll.addView(list);setContentView(scroll);
    }
    @Override protected void onResume(){super.onResume();home();}
    @Override protected void onPause(){
        epoch++;if(current!=null)current.dismiss();current=null;list.removeAllViews();super.onPause();
    }
    void text(String line){
        TextView t=new TextView(this);t.setText(line);t.setTextSize(17);t.setPadding(0,18,0,18);list.addView(t);
    }
    void button(String label,Runnable fn){
        Button b=new Button(this);b.setText(label);b.setAllCaps(false);
        b.setFilterTouchesWhenObscured(true);b.setOnClickListener(v->fn.run());list.addView(b);
    }
    void ask(String title,String detail,String yes,Runnable fn){
        int version=epoch;
        current=new AlertDialog.Builder(this).setTitle(title).setMessage(detail)
            .setNegativeButton("Decline",null).setPositiveButton(yes,(d,i)->{
                if(version==epoch)fn.run();
            }).create();
        current.getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
        current.show();
        current.getButton(AlertDialog.BUTTON_POSITIVE).setFilterTouchesWhenObscured(true);
    }
    void home(){
        epoch++;list.removeAllViews();
        text("Jerry Local  /  Reply desk");
        text("Android notification access is broad. Jerry requests active notifications only when you ask, filters them on this device and keeps no history. No network access. Disable access in Android settings at any time.");
        button("Notification access settings",()->startActivity(new Intent(Settings.ACTION_NOTIFICATION_LISTENER_SETTINGS)));
        if(Inbox.ready()) button("Find messaging apps",()->ask("List active apps?","Android returns active notifications, including private data. Only eligible app identifiers will be shown.","Allow once",this::apps));
        else text("Notification access is off or connecting. Return here after enabling it.");
    }
    static Notification.Action reply(StatusBarNotification s){
        Notification n=s.getNotification();
        if(!android.os.Process.myUserHandle().equals(s.getUser())||!Notification.CATEGORY_MESSAGE.equals(n.category)
           ||(n.flags&Notification.FLAG_GROUP_SUMMARY)!=0||n.actions==null)return null;
        Notification.Action match=null;
        for(Notification.Action a:n.actions){
            if(a==null||a.actionIntent==null||!s.getPackageName().equals(a.actionIntent.getCreatorPackage())
                ||a.getSemanticAction()!=Notification.Action.SEMANTIC_ACTION_REPLY)continue;
            RemoteInput[] inputs=a.getRemoteInputs();
            if(inputs==null||inputs.length!=1||!inputs[0].getAllowFreeFormInput())continue;
            if(match!=null)return null;
            match=a;
        }
        return match;
    }
    void apps(){
        home();Set<String> names=new TreeSet<>();
        for(StatusBarNotification s:Inbox.current())if(reply(s)!=null)names.add(s.getPackageName());
        if(names.isEmpty())text("No compatible active replies. Open the original app to continue.");
        for(String pkg:names)button((pkg.equals("com.whatsapp")?"WhatsApp • ":"")+pkg,
            ()->ask("Review "+pkg+"?","Display active message previews from this app once. No messages will be sent.","Allow once",()->previews(pkg)));
    }
    static String field(StatusBarNotification s,String key){
        CharSequence c=s.getNotification().extras.getCharSequence(key);
        return c==null?"":c.toString();
    }
    void previews(String pkg){
        epoch++;list.removeAllViews();button("Close previews",this::home);text(pkg);
        int count=0;
        for(StatusBarNotification s:Inbox.current()){
            if(!pkg.equals(s.getPackageName()))continue;
            Notification.Action a=reply(s);
            if(a==null)continue;
            String name=field(s,Notification.EXTRA_TITLE),msg=field(s,Notification.EXTRA_TEXT);
            if(name.trim().isEmpty()||msg.trim().isEmpty()||name.length()>120||msg.length()>1500||
               secret.matcher(name+" "+msg).find()||s.getNotification().extras.getBoolean(Notification.EXTRA_IS_GROUP_CONVERSATION))continue;
            count++;
            text("Sender unverified • "+name+"\n"+msg);
            if(suspicious.matcher(name+" "+msg).find()){
                text("Potential risk. Verify separately in the original app.");continue;
            }
            button("Draft reply",()->compose(s,a,name,msg));
        }
        if(count==0)text("No eligible messages. Sensitive, grouped or incomplete notifications may be hidden.");
    }
    void compose(StatusBarNotification original,Notification.Action action,String name,String msg){
        epoch++;list.removeAllViews();
        String pkg=original.getPackageName();
        text(pkg+"\nSender unverified • "+name+"\n"+msg);
        EditText input=new EditText(this);input.setHint("Write a reply");list.addView(input);
        button("Yes",()->input.setText("Yes."));
        button("No",()->input.setText("No, thanks."));
        button("Decline and close",this::home);
        button("Review",()->{
            String out=input.getText().toString().trim();
            if(out.isEmpty()||out.length()>500||secret.matcher(out).find()||suspicious.matcher(out).find()){
                input.setError("Use a short reply without sensitive codes, payments or links.");return;
            }
            long deadline=SystemClock.elapsedRealtime()+60000;
            ask("Send once?",pkg+"\nConversation • "+name+"\n\nYour reply\n"+out,"Allow & send",()->{
                home();
                if(SystemClock.elapsedRealtime()>=deadline){text("Expired. No reply sent.");return;}
                for(StatusBarNotification fresh:Inbox.current()){
                    if(!original.getKey().equals(fresh.getKey())||fresh.getPostTime()!=original.getPostTime()
                      ||!pkg.equals(fresh.getPackageName())||!name.equals(field(fresh,Notification.EXTRA_TITLE))
                      ||!msg.equals(field(fresh,Notification.EXTRA_TEXT)))continue;
                    Notification.Action a=reply(fresh);
                    if(a==null||!action.actionIntent.equals(a.actionIntent))break;
                    RemoteInput[] fields=a.getRemoteInputs();
                    Bundle values=new Bundle();values.putCharSequence(fields[0].getResultKey(),out);
                    Intent data=new Intent();RemoteInput.addResultsToIntent(fields,data,values);
                    try{
                        a.actionIntent.send(this,0,data);
                        text("Reply handed to "+pkg+". Check delivery there.");
                    }catch(PendingIntent.CanceledException|SecurityException e){text("Reply unavailable. Check the original app.");}
                    return;
                }
                text("Notification changed or expired. Review again.");
            });
        });
    }
}
