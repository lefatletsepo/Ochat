package com.lefatlestudios.ochat;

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
}
