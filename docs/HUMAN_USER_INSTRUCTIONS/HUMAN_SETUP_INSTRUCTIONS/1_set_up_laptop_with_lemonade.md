# 1. Set up your laptop with Lemonade

Lemonade Server runs an AI model on your own laptop. The extension asks that model what to do next on a website, so the pages it reads are not sent to an online AI service.

When you finish this file, Lemonade is running and has a model. Then do [2_set_up_firefox_extension.md](2_set_up_firefox_extension.md).

## Before you start

You need:

- A laptop with Windows or Linux.
- **Minimum:** a recent AMD Ryzen processor with built-in graphics, and 32 GB of memory.
- **Recommended:** 64 GB of memory or more, for the larger model below.
- **Optional:** an NPU. It is handy mostly for using less power, such as on battery, rather than for speed. These steps do not use it.
- About 10 GB of free disk space, or 25 GB for the larger model.
- An internet connection for the downloads.

Recommended: create a separate user account on the laptop just for AI-Ranger, and do both setup files in that account. It keeps the browser that gets driven apart from your everyday one.

## Step 1: Install Lemonade Server

1. Go to https://lemonade-server.ai and follow the install instructions for your operating system.
2. Open a terminal (on Windows: PowerShell) and check that Lemonade is running:

   ```
   lemonade-server status
   ```

   It should say "Server is running on port" and a number. If it is not running, start Lemonade from your applications menu and run the command again.

## Step 2: Download a model

1. In the terminal, download one Google Gemma model.

   With 64 GB of memory or more, use Gemma 4 26B A4B. It is about 18 GB, and in tests it carried out every task correctly:

   ```
   lemonade-server pull Gemma-4-26B-A4B-it-GGUF
   ```

   With less memory, use Gemma 3 4B. It is about 3.5 GB and faster, but it makes mistakes:

   ```
   lemonade-server pull Gemma-3-4b-it-GGUF
   ```

2. Check that it arrived. The list should include the model you chose:

   ```
   lemonade-server list --downloaded
   ```

Which models you can use:

- Use Google Gemma. If Gemma does not work well on your laptop, use a Meta Llama or Microsoft Phi model.
- Do not use Qwen or DeepSeek models, even if Lemonade suggests them. The extension does not list them.
- A larger model usually follows instructions better, but needs more memory. The panel suggests the largest one you have downloaded that fits its memory setting.

## Done when

- [ ] `lemonade-server status` says the server is running.
- [ ] `lemonade-server list --downloaded` shows a Gemma model.

Next: [2_set_up_firefox_extension.md](2_set_up_firefox_extension.md).
