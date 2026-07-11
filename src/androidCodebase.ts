export interface AndroidFile {
  name: string;
  path: string;
  category: "Java Classes" | "Layout XMLs" | "Drawables (XML)";
  language: "java" | "xml";
  description: string;
  content: string;
}

export const androidCodebase: AndroidFile[] = [
  {
    name: "MainChatActivity.java",
    path: "java/com/lefatlestudios/ochat/MainChatActivity.java",
    category: "Java Classes",
    language: "java",
    description: "The primary entry point controller. Initializes the message list, configures the RecyclerView with stack-from-end settings, binds click actions, handles message state updates, and drives simulated automated bot replies.",
    content: `package com.lefatlestudios.ochat;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.os.Bundle;
import android.text.TextUtils;
import android.view.View;
import android.widget.EditText;
import android.widget.ImageButton;
import android.widget.TextView;
import android.widget.Toast;
import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Locale;

/**
 * Main Chat Activity for Ochat
 * Built using pure Java by LefatleStudios.
 */
public class MainChatActivity extends AppCompatActivity {

    private RecyclerView recyclerChat;
    private ChatMessageAdapter adapter;
    private List<ChatMessage> messageList;
    private EditText editMessage;
    private ImageButton btnSend;
    private ImageButton btnAttach;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main_chat);

        messageList = new ArrayList<>();
        initViews();
        setupRecyclerView();
        loadSampleData();

        // Send Button Action
        btnSend.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                sendMessage();
            }
        });

        // Attachment Button Action
        btnAttach.setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                simulateImageAttachment();
            }
        });
    }

    private void initViews() {
        recyclerChat = findViewById(R.id.recycler_chat);
        editMessage = findViewById(R.id.edit_message);
        btnSend = findViewById(R.id.btn_send);
        btnAttach = findViewById(R.id.btn_attach);
    }

    private void setupRecyclerView() {
        adapter = new ChatMessageAdapter(messageList);
        adapter.setOnItemLongClickListener(new ChatMessageAdapter.OnItemLongClickListener() {
            @Override
            public void onItemLongClick(ChatMessage message, int position) {
                showMessageOptionsBottomSheet(message, position);
            }
        });
        LinearLayoutManager layoutManager = new LinearLayoutManager(this);
        // Stacks items from the bottom so the feed resembles real conversation flows
        layoutManager.setStackFromEnd(true);
        recyclerChat.setLayoutManager(layoutManager);
        recyclerChat.setAdapter(adapter);
    }

    private void loadSampleData() {
        messageList.add(new ChatMessage("Hey! Welcome to Ochat 🚀", "11:40 AM", false));
        messageList.add(new ChatMessage("This is a premium dark-themed interface built specifically for LefatleStudios.", "11:41 AM", false));
        messageList.add(new ChatMessage("Wow, it looks incredibly clean and super-rounded! 😍", "11:42 AM", true));
        messageList.add(new ChatMessage("Yes, absolutely! Every detail conforms to the smooth rounded aesthetic.", "11:43 AM", false));
        messageList.add(new ChatMessage("Give it a try. Type a message and tap the circular send button below!", "11:44 AM", false));
        adapter.notifyDataSetChanged();
        scrollToBottom();
    }

    private void sendMessage() {
        String text = editMessage.getText().toString().trim();
        if (!TextUtils.isEmpty(text)) {
            // Get current formatted time
            String currentTime = new SimpleDateFormat("h:mm a", Locale.getDefault()).format(new Date());

            // Append sent message
            ChatMessage sentMsg = new ChatMessage(text, currentTime, true);
            messageList.add(sentMsg);
            adapter.notifyItemInserted(messageList.size() - 1);
            scrollToBottom();

            // Clear input box
            editMessage.setText("");

            // Trigger a beautiful, delayed auto-reply from the simulator agent
            simulateAutoReply();
        }
    }

    private void simulateAutoReply() {
        recyclerChat.postDelayed(new Runnable() {
            @Override
            public void run() {
                String currentTime = new SimpleDateFormat("h:mm a", Locale.getDefault()).format(new Date());
                ChatMessage replyMsg = new ChatMessage("Message received! Your Ochat UI looks incredible! 💫", currentTime, false);
                messageList.add(replyMsg);
                adapter.notifyItemInserted(messageList.size() - 1);
                scrollToBottom();
            }
        }, 1200);
    }

    private void simulateImageAttachment() {
        // Simulate selecting and attaching an image by showing a temporary dialog, Toast,
        // or appending a pre-defined image message to the list to show high-fidelity simulation!
        String currentTime = new SimpleDateFormat("h:mm a", Locale.getDefault()).format(new Date());
        ChatMessage sentMsg = new ChatMessage("Sent an image attachment 🖼️", currentTime, true);
        messageList.add(sentMsg);
        adapter.notifyItemInserted(messageList.size() - 1);
        scrollToBottom();

        // Trigger auto reply acknowledging the image attachment
        recyclerChat.postDelayed(new Runnable() {
            @Override
            public void run() {
                String replyTime = new SimpleDateFormat("h:mm a", Locale.getDefault()).format(new Date());
                ChatMessage replyMsg = new ChatMessage("Awesome photo! Received perfectly on Ochat core server. 📸", replyTime, false);
                messageList.add(replyMsg);
                adapter.notifyItemInserted(messageList.size() - 1);
                scrollToBottom();
            }
        }, 1200);
    }

    private void showMessageOptionsBottomSheet(final ChatMessage message, final int position) {
        final BottomSheetDialog bottomSheetDialog = new BottomSheetDialog(this);
        View sheetView = getLayoutInflater().inflate(R.layout.layout_message_options_sheet, null);

        TextView txtMessagePreview = sheetView.findViewById(R.id.txt_message_preview);
        View btnCopy = sheetView.findViewById(R.id.btn_copy);
        View btnDelete = sheetView.findViewById(R.id.btn_delete);
        View btnReply = sheetView.findViewById(R.id.btn_reply);

        if (txtMessagePreview != null) {
            txtMessagePreview.setText(message.getMessage());
        }

        if (btnCopy != null) {
            btnCopy.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    ClipboardManager clipboard = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
                    ClipData clip = ClipData.newPlainText("Ochat Message", message.getMessage());
                    if (clipboard != null) {
                        clipboard.setPrimaryClip(clip);
                        Toast.makeText(MainChatActivity.this, "Copied to clipboard!", Toast.LENGTH_SHORT).show();
                    }
                    bottomSheetDialog.dismiss();
                }
            });
        }

        if (btnDelete != null) {
            btnDelete.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    if (position >= 0 && position < messageList.size()) {
                        messageList.remove(position);
                        adapter.notifyItemRemoved(position);
                        Toast.makeText(MainChatActivity.this, "Message deleted", Toast.LENGTH_SHORT).show();
                    }
                    bottomSheetDialog.dismiss();
                }
            });
        }

        if (btnReply != null) {
            btnReply.setOnClickListener(new View.OnClickListener() {
                @Override
                public void onClick(View v) {
                    editMessage.setText("Replying to \"" + message.getMessage() + "\": ");
                    editMessage.setSelection(editMessage.getText().length());
                    editMessage.requestFocus();
                    bottomSheetDialog.dismiss();
                }
            });
        }

        bottomSheetDialog.setContentView(sheetView);
        bottomSheetDialog.show();
    }

    private void scrollToBottom() {
        if (!messageList.isEmpty()) {
            recyclerChat.smoothScrollToPosition(messageList.size() - 1);
        }
    }
}`
  },
  {
    name: "ChatMessageAdapter.java",
    path: "java/com/lefatlestudios/ochat/ChatMessageAdapter.java",
    category: "Java Classes",
    language: "java",
    description: "Multi-view type RecyclerView Adapter that distinguishes sent vs received messages. Dynamically inflates standard layouts and wires them to their respective visual ViewHolders.",
    content: `package com.lefatlestudios.ochat;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;
import java.util.List;

/**
 * RecyclerView Adapter for Chat Message History
 * Custom-built by LefatleStudios for Ochat.
 */
public class ChatMessageAdapter extends RecyclerView.Adapter<RecyclerView.ViewHolder> {

    private static final int TYPE_SENT = 1;
    private static final int TYPE_RECEIVED = 2;

    public interface OnItemLongClickListener {
        void onItemLongClick(ChatMessage message, int position);
    }

    private final List<ChatMessage> messageList;
    private OnItemLongClickListener longClickListener;

    public ChatMessageAdapter(List<ChatMessage> messageList) {
        this.messageList = messageList;
    }

    public void setOnItemLongClickListener(OnItemLongClickListener listener) {
        this.longClickListener = listener;
    }

    @Override
    public int getItemViewType(int position) {
        ChatMessage message = messageList.get(position);
        if (message.isSent()) {
            return TYPE_SENT;
        } else {
            return TYPE_RECEIVED;
        }
    }

    @NonNull
    @Override
    public RecyclerView.ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        if (viewType == TYPE_SENT) {
            View view = LayoutInflater.from(parent.getContext())
                    .inflate(R.layout.item_message_sent, parent, false);
            return new SentViewHolder(view);
        } else {
            View view = LayoutInflater.from(parent.getContext())
                    .inflate(R.layout.item_message_received, parent, false);
            return new ReceivedViewHolder(view);
        }
    }

    @Override
    public void onBindViewHolder(@NonNull RecyclerView.ViewHolder holder, int position) {
        ChatMessage message = messageList.get(position);
        if (holder instanceof SentViewHolder) {
            ((SentViewHolder) holder).bind(message);
        } else if (holder instanceof ReceivedViewHolder) {
            ((ReceivedViewHolder) holder).bind(message);
        }

        holder.itemView.setOnLongClickListener(new View.OnLongClickListener() {
            @Override
            public boolean onLongClick(View v) {
                if (longClickListener != null) {
                    longClickListener.onItemLongClick(message, holder.getAdapterPosition());
                    return true;
                }
                return false;
            }
        });
    }

    @Override
    public int getItemCount() {
        return messageList.size();
    }

    // ViewHolder for Sent Messages
    static class SentViewHolder extends RecyclerView.ViewHolder {
        private final TextView txtBody;
        private final TextView txtTime;

        public SentViewHolder(@NonNull View itemView) {
            super(itemView);
            txtBody = itemView.findViewById(R.id.txt_message_body);
            txtTime = itemView.findViewById(R.id.txt_message_time);
        }

        public void bind(ChatMessage message) {
            txtBody.setText(message.getMessage());
            txtTime.setText(message.getTimestamp());
        }
    }

    // ViewHolder for Received Messages
    static class ReceivedViewHolder extends RecyclerView.ViewHolder {
        private final TextView txtBody;
        private final TextView txtTime;

        public ReceivedViewHolder(@NonNull View itemView) {
            super(itemView);
            txtBody = itemView.findViewById(R.id.txt_message_body);
            txtTime = itemView.findViewById(R.id.txt_message_time);
        }

        public void bind(ChatMessage message) {
            txtBody.setText(message.getMessage());
            txtTime.setText(message.getTimestamp());
        }
    }
}`
  },
  {
    name: "ChatMessage.java",
    path: "java/com/lefatlestudios/ochat/ChatMessage.java",
    category: "Java Classes",
    language: "java",
    description: "The lightweight data object model for representing message instances. Holds message text, human-readable timestamp string, and a sender classification boolean.",
    content: `package com.lefatlestudios.ochat;

/**
 * Message Model for Ochat
 * Created by LefatleStudios.
 */
public class ChatMessage {
    private String message;
    private String timestamp;
    private boolean isSent;

    public ChatMessage(String message, String timestamp, boolean isSent) {
        this.message = message;
        this.timestamp = timestamp;
        this.isSent = isSent;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }

    public String getTimestamp() {
        return timestamp;
    }

    public void setTimestamp(String timestamp) {
        this.timestamp = timestamp;
    }

    public boolean isSent() {
        return isSent;
    }

    public void setSent(boolean sent) {
        isSent = sent;
    }
}`
  },
  {
    name: "activity_main_chat.xml",
    path: "res/layout/activity_main_chat.xml",
    category: "Layout XMLs",
    language: "xml",
    description: "Main activity layout using ConstraintLayout. Hosts a LefatleStudios custom action header, RecyclerView for chat history, and the oval edit text wrapper paired alongside the premium circular send button.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<androidx.constraintlayout.widget.ConstraintLayout 
    xmlns:android="http://schemas.android.com/apk/res/android"
    xmlns:app="http://schemas.android.com/apk/res-auto"
    xmlns:tools="http://schemas.android.com/tools"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="#0F0F1E"
    tools:context="com.lefatlestudios.ochat.MainChatActivity">

    <!-- Header / Toolbar with LefatleStudios Branding -->
    <RelativeLayout
        android:id="@+id/layout_header"
        android:layout_width="match_parent"
        android:layout_height="64dp"
        android:background="#16162A"
        android:elevation="4dp"
        android:paddingHorizontal="16dp"
        app:layout_constraintTop_toTopOf="parent">

        <ImageView
            android:id="@+id/img_profile"
            android:layout_width="40dp"
            android:layout_height="40dp"
            android:layout_centerVertical="true"
            android:src="@drawable/ic_profile_placeholder"
            android:contentDescription="Profile Picture" />

        <LinearLayout
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_centerVertical="true"
            android:layout_marginStart="12dp"
            android:layout_toEndOf="@id/img_profile"
            android:orientation="vertical">

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="Ochat"
                android:textColor="#FFFFFF"
                android:textSize="18sp"
                android:textStyle="bold" />

            <TextView
                android:layout_width="wrap_content"
                android:layout_height="wrap_content"
                android:text="by LefatleStudios • Active"
                android:textColor="#00E676"
                android:textSize="12sp" />
        </LinearLayout>

        <!-- Right action placeholder for premium design alignment -->
        <View
            android:layout_width="10dp"
            android:layout_height="10dp"
            android:layout_alignParentEnd="true"
            android:layout_centerVertical="true"
            android:background="@drawable/bg_send_button"
            android:backgroundTint="#00E676" />
    </RelativeLayout>

    <!-- Message History RecyclerView -->
    <androidx.recyclerview.widget.RecyclerView
        android:id="@+id/recycler_chat"
        android:layout_width="match_parent"
        android:layout_height="0dp"
        android:clipToPadding="false"
        android:padding="12dp"
        app:layout_constraintBottom_toTopOf="@id/layout_input_area"
        app:layout_constraintTop_toBottomOf="@id/layout_header" />

    <!-- Bottom Input Container -->
    <androidx.constraintlayout.widget.ConstraintLayout
        android:id="@+id/layout_input_area"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:background="#0F0F1E"
        android:padding="12dp"
        app:layout_constraintBottom_toBottomOf="parent">

        <!-- Oval Input Container Wrapper -->
        <LinearLayout
            android:id="@+id/layout_input_wrapper"
            android:layout_width="0dp"
            android:layout_height="50dp"
            android:layout_marginEnd="12dp"
            android:background="@drawable/bg_input_oval"
            android:orientation="horizontal"
            android:gravity="center_vertical"
            android:paddingStart="8dp"
            android:paddingEnd="12dp"
            app:layout_constraintBottom_toBottomOf="parent"
            app:layout_constraintEnd_toStartOf="@id/btn_send"
            app:layout_constraintStart_toStartOf="parent"
            app:layout_constraintTop_toTopOf="parent">

            <!-- Attachment Trigger 'Plus' Button -->
            <ImageButton
                android:id="@+id/btn_attach"
                android:layout_width="36dp"
                android:layout_height="36dp"
                android:background="?attr/selectableItemBackgroundBorderless"
                android:src="@drawable/ic_plus"
                android:contentDescription="Attach Image"
                android:scaleType="centerInside"
                android:padding="6dp" />

            <!-- Input EditText -->
            <EditText
                android:id="@+id/edit_message"
                android:layout_width="0dp"
                android:layout_height="match_parent"
                android:layout_weight="1"
                android:background="@null"
                android:hint="Type a message..."
                android:textColorHint="#8E8E93"
                android:textColor="#FFFFFF"
                android:textSize="15sp"
                android:inputType="textCapSentences|textMultiLine"
                android:maxLines="4"
                android:paddingHorizontal="8dp"
                android:paddingVertical="12dp" />

        </LinearLayout>

        <!-- Circular Send Button -->
        <ImageButton
            android:id="@+id/btn_send"
            android:layout_width="50dp"
            android:layout_height="50dp"
            android:background="@drawable/bg_send_button"
            android:src="@drawable/ic_send"
            android:contentDescription="Send Button"
            android:padding="13dp"
            android:scaleType="centerInside"
            app:layout_constraintBottom_toBottomOf="parent"
            app:layout_constraintEnd_toEndOf="parent"
            app:layout_constraintTop_toTopOf="parent" />

    </androidx.constraintlayout.widget.ConstraintLayout>

</androidx.constraintlayout.widget.ConstraintLayout>`
  },
  {
    name: "item_message_received.xml",
    path: "res/layout/item_message_received.xml",
    category: "Layout XMLs",
    language: "xml",
    description: "Row item layout for incoming messages. Features a profile avatar silhouette aligned to the bottom, the bubble wrapping with generous padding, and high corner radiuses with a customized tail tip.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:orientation="horizontal"
    android:paddingVertical="4dp"
    android:paddingHorizontal="4dp">

    <!-- Small Sender Avatar Icon on Left -->
    <ImageView
        android:id="@+id/img_sender_avatar"
        android:layout_width="32dp"
        android:layout_height="32dp"
        android:layout_gravity="bottom"
        android:layout_marginEnd="8dp"
        android:src="@drawable/ic_profile_placeholder"
        android:contentDescription="Sender Avatar" />

    <!-- Message Bubble -->
    <LinearLayout
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_weight="0"
        android:background="@drawable/bg_bubble_received"
        android:orientation="vertical"
        android:paddingHorizontal="16dp"
        android:paddingVertical="10dp"
        android:maxWidth="260dp">

        <TextView
            android:id="@+id/txt_message_body"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:textColor="#FFFFFF"
            android:textSize="15sp"
            android:text="Received message body preview text." />

        <TextView
            android:id="@+id/txt_message_time"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_gravity="end"
            android:layout_marginTop="4dp"
            android:textColor="#8E8E93"
            android:textSize="10sp"
            android:text="11:45 AM" />
    </LinearLayout>

    <!-- Invisible weight spacer to limit message bubble width on larger screens -->
    <View
        android:layout_width="0dp"
        android:layout_height="0dp"
        android:layout_weight="1" />

</LinearLayout>`
  },
  {
    name: "item_message_sent.xml",
    path: "res/layout/item_message_sent.xml",
    category: "Layout XMLs",
    language: "xml",
    description: "Row item layout for outgoing messages. Configures a transparent leading Spacer to push the bubble layout securely to the right margins, styled in the vivid LefatleStudios accent shade.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:orientation="horizontal"
    android:paddingVertical="4dp"
    android:paddingHorizontal="4dp">

    <!-- Invisible weight spacer to push bubble to the right side -->
    <View
        android:layout_width="0dp"
        android:layout_height="0dp"
        android:layout_weight="1" />

    <!-- Message Bubble -->
    <LinearLayout
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_weight="0"
        android:background="@drawable/bg_bubble_sent"
        android:orientation="vertical"
        android:paddingHorizontal="16dp"
        android:paddingVertical="10dp"
        android:maxWidth="260dp">

        <TextView
            android:id="@+id/txt_message_body"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:textColor="#FFFFFF"
            android:textSize="15sp"
            android:text="Sent message body preview text." />

        <TextView
            android:id="@+id/txt_message_time"
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:layout_gravity="end"
            android:layout_marginTop="4dp"
            android:textColor="#E4E4E6"
            android:alpha="0.8"
            android:textSize="10sp"
            android:text="11:46 AM" />
    </LinearLayout>

</LinearLayout>`
  },
  {
    name: "bg_bubble_received.xml",
    path: "res/drawable/bg_bubble_received.xml",
    category: "Drawables (XML)",
    language: "xml",
    description: "Background shape resource for received text bubbles. Sets a dark grey solid tint matching #2C2C2E and high radiuses on all corners except the bottom-left corner.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <!-- Subtle premium dark contrast for received messages -->
    <solid android:color="#2C2C2E" />
    <corners
        android:topLeftRadius="24dp"
        android:topRightRadius="24dp"
        android:bottomLeftRadius="8dp"
        android:bottomRightRadius="24dp" />
</shape>`
  },
  {
    name: "bg_bubble_sent.xml",
    path: "res/drawable/bg_bubble_sent.xml",
    category: "Drawables (XML)",
    language: "xml",
    description: "Background shape resource for sent text bubbles. Solidifies the premium indigo-violet accent color (#5352ED) and uses high corners with a customized bottom-right corner tail.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <!-- Premium accent color [ACCENT_COLOR] = #5352ED -->
    <solid android:color="#5352ED" />
    <corners
        android:topLeftRadius="24dp"
        android:topRightRadius="24dp"
        android:bottomLeftRadius="24dp"
        android:bottomRightRadius="8dp" />
</shape>`
  },
  {
    name: "bg_input_oval.xml",
    path: "res/drawable/bg_input_oval.xml",
    category: "Drawables (XML)",
    language: "xml",
    description: "Oval shape background for the text input block. Built using a 28dp high corners radius, a solid #1C1C1E slate canvas, and a subtle stroke outline.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <!-- Deep dark background for smooth text input -->
    <solid android:color="#1C1C1E" />
    <stroke
        android:width="1dp"
        android:color="#2C2C2E" />
    <corners android:radius="28dp" />
</shape>`
  },
  {
    name: "bg_send_button.xml",
    path: "res/drawable/bg_send_button.xml",
    category: "Drawables (XML)",
    language: "xml",
    description: "Circular oval-based background drawable for the action button. Uses the developer accent tint to complete the premium visual experience.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="oval">
    <!-- Circle background matching accent color [ACCENT_COLOR] = #5352ED -->
    <solid android:color="#5352ED" />
</shape>`
  },
  {
    name: "ic_send.xml",
    path: "res/drawable/ic_send.xml",
    category: "Drawables (XML)",
    language: "xml",
    description: "A customized Android Vector graphic depicting a fast send paper-airplane, perfectly balanced to align with the circular layout dimensions.",
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
  <path
      android:fillColor="#FFFFFF"
      android:pathData="M2.01,21L23,12 2.01,3 2,10l15,2 -15,2z"/>
</vector>`
  },
  {
    name: "ic_profile_placeholder.xml",
    path: "res/drawable/ic_profile_placeholder.xml",
    category: "Drawables (XML)",
    language: "xml",
    description: "Circular vector profile shape representing a user silhouette inside a neutral slate background frame.",
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="40dp"
    android:height="40dp"
    android:viewportWidth="40"
    android:viewportHeight="40">
  <!-- Circular background representing the profile avatar frame -->
  <path
      android:fillColor="#2C2C2E"
      android:pathData="M20,20m-20,0a20,20 0,1 1,40 0a20,20 0,1 1,-40 0"/>
  <!-- User silhouette profile vector -->
  <path
      android:fillColor="#8E8E93"
      android:pathData="M20,21c3.87,0 7,3.13 7,7v2H13v-2c0,-3.87 3.13,-7 7,-7zm0,-11c2.21,0 4,1.79 4,4s-1.79,4 -4,4 -4,-1.79 -4,-4 1.79,-4 4,-4z"/>
</vector>`
  },
  {
    name: "ic_plus.xml",
    path: "res/drawable/ic_plus.xml",
    category: "Drawables (XML)",
    language: "xml",
    description: "A standard plus/add icon vector drawable representing an image or file attachment trigger.",
    content: `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
  <path
      android:fillColor="#FFFFFF"
      android:pathData="M19,13h-6v6h-2v-6H5v-2h6V5h2v6h6v2Z"/>
</vector>`
  },
  {
    name: "layout_message_options_sheet.xml",
    path: "res/layout/layout_message_options_sheet.xml",
    category: "Layout XMLs",
    language: "xml",
    description: "Layout defining the bottom sheet options menu for a long-pressed message. Displays a message text preview alongside custom list options for Reply, Copy Message, and Delete (with high-contrast red accent colors).",
    content: `<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:layout_width="match_parent"
    android:layout_height="wrap_content"
    android:orientation="vertical"
    android:background="@drawable/bg_bottom_sheet"
    android:padding="20dp">

    <!-- Drag Handle Indicator -->
    <View
        android:layout_width="40dp"
        android:layout_height="4dp"
        android:background="#2C2C2E"
        android:layout_gravity="center_horizontal"
        android:layout_marginBottom="16dp" />

    <TextView
        android:id="@+id/txt_message_preview"
        android:layout_width="match_parent"
        android:layout_height="wrap_content"
        android:textColor="#FFFFFF"
        android:textSize="14sp"
        android:textStyle="italic"
        android:maxLines="2"
        android:ellipsize="end"
        android:layout_marginBottom="20dp"
        android:padding="12dp"
        android:background="#1C1C1E" />

    <!-- Reply Option -->
    <LinearLayout
        android:id="@+id/btn_reply"
        android:layout_width="match_parent"
        android:layout_height="48dp"
        android:orientation="horizontal"
        android:gravity="center_vertical"
        android:background="?attr/selectableItemBackground"
        android:clickable="true"
        android:focusable="true"
        android:paddingHorizontal="8dp"
        android:layout_marginBottom="8dp">

        <ImageView
            android:layout_width="24dp"
            android:layout_height="24dp"
            android:src="@android:drawable/ic_menu_revert"
            android:tint="#FFFFFF"
            android:layout_marginEnd="12dp" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Reply"
            android:textColor="#FFFFFF"
            android:textSize="16sp" />
    </LinearLayout>

    <!-- Copy Option -->
    <LinearLayout
        android:id="@+id/btn_copy"
        android:layout_width="match_parent"
        android:layout_height="48dp"
        android:orientation="horizontal"
        android:gravity="center_vertical"
        android:background="?attr/selectableItemBackground"
        android:clickable="true"
        android:focusable="true"
        android:paddingHorizontal="8dp"
        android:layout_marginBottom="8dp">

        <ImageView
            android:layout_width="24dp"
            android:layout_height="24dp"
            android:src="@android:drawable/ic_menu_set_as"
            android:tint="#FFFFFF"
            android:layout_marginEnd="12dp" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Copy Message"
            android:textColor="#FFFFFF"
            android:textSize="16sp" />
    </LinearLayout>

    <!-- Delete Option -->
    <LinearLayout
        android:id="@+id/btn_delete"
        android:layout_width="match_parent"
        android:layout_height="48dp"
        android:orientation="horizontal"
        android:gravity="center_vertical"
        android:background="?attr/selectableItemBackground"
        android:clickable="true"
        android:focusable="true"
        android:paddingHorizontal="8dp">

        <ImageView
            android:layout_width="24dp"
            android:layout_height="24dp"
            android:src="@android:drawable/ic_menu_delete"
            android:tint="#FF453A"
            android:layout_marginEnd="12dp" />

        <TextView
            android:layout_width="wrap_content"
            android:layout_height="wrap_content"
            android:text="Delete"
            android:textColor="#FF453A"
            android:textSize="16sp"
            android:textStyle="bold" />
    </LinearLayout>

</LinearLayout>`
  },
  {
    name: "bg_bottom_sheet.xml",
    path: "res/drawable/bg_bottom_sheet.xml",
    category: "Drawables (XML)",
    language: "xml",
    description: "Rounded corners background drawable shape specifically designed for the custom material bottom sheet dialog, aligning with Ochat's high-contrast slate aesthetic.",
    content: `<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <solid android:color="#141417" />
    <corners
        android:topLeftRadius="24dp"
        android:topRightRadius="24dp"
        android:bottomLeftRadius="0dp"
        android:bottomRightRadius="0dp" />
</shape>`
  }
];
