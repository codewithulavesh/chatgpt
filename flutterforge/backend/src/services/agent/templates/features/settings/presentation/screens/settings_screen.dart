import "package:flutter/material.dart";
import "package:flutter_riverpod/flutter_riverpod.dart";
import "package:shared_preferences/shared_preferences.dart";

class SettingsScreen extends ConsumerWidget {
  const SettingsScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return Scaffold(
      appBar: AppBar(title: const Text("Settings")),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Card(
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.palette_outlined),
                  title: const Text("Theme"),
                  subtitle: const Text("Choose app theme"),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () => _showThemeDialog(context),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.storage_outlined),
                  title: const Text("Storage"),
                  subtitle: const Text("Manage local data"),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () => _showStorageDialog(context, ref),
                ),
                const Divider(height: 1),
                ListTile(
                  leading: const Icon(Icons.info_outline),
                  title: const Text("About"),
                  subtitle: const Text("App version and info"),
                  trailing: const Icon(Icons.chevron_right),
                  onTap: () => _showAboutDialog(context),
                ),
              ],
            ),
          ),
          const SizedBox(height: 16),
          Card(
            child: Column(
              children: [
                ListTile(
                  leading: const Icon(Icons.delete_forever, color: Colors.red),
                  title: const Text("Clear All Tasks", style: TextStyle(color: Colors.red)),
                  subtitle: const Text("Permanently delete all tasks"),
                  onTap: () => _confirmClearAll(context, ref),
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  void _showThemeDialog(BuildContext context) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text("Theme"),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            RadioListTile<ThemeMode>(
              title: const Text("System Default"),
              value: ThemeMode.system,
              groupValue: ThemeMode.system,
              onChanged: (_) => Navigator.pop(context),
            ),
            RadioListTile<ThemeMode>(
              title: const Text("Light"),
              value: ThemeMode.light,
              groupValue: ThemeMode.system,
              onChanged: (_) => Navigator.pop(context),
            ),
            RadioListTile<ThemeMode>(
              title: const Text("Dark"),
              value: ThemeMode.dark,
              groupValue: ThemeMode.system,
              onChanged: (_) => Navigator.pop(context),
            ),
          ],
        ),
      ),
    );
  }

  void _showStorageDialog(BuildContext context, WidgetRef ref) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text("Storage Info"),
        content: FutureBuilder<int>(
          future: _getTaskCount(),
          builder: (context, snapshot) => Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text("Tasks: ${snapshot.data ?? 0}"),
              const SizedBox(height: 8),
              const Text("Storage: SharedPreferences (local)"),
            ],
          ),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text("Close"),
          ),
        ],
      ),
    );
  }

  Future<int> _getTaskCount() async {
    try {
      final prefs = await SharedPreferences.getInstance();
      final jsonString = prefs.getString("tasks");
      if (jsonString == null) return 0;
      final List<dynamic> jsonList = jsonString.contains("[") ? [] : []; // Simple check
      return jsonList.length;
    } catch (e) {
      return 0;
    }
  }

  void _showAboutDialog(BuildContext context) {
    showAboutDialog(
      context: context,
      applicationName: "TaskMaster",
      applicationVersion: "1.0.0",
      applicationIcon: const FlutterLogo(size: 48),
      children: [
        const Text("A complete task management app built with Flutter, Riverpod, GoRouter, and SharedPreferences."),
        const SizedBox(height: 16),
        const Text("Features:"),
        const Text("• Clean Architecture"),
        const Text("• Riverpod State Management"),
        const Text("• GoRouter Navigation"),
        const Text("• Local Storage"),
        const Text("• Material 3 Design"),
      ],
    );
  }

  void _confirmClearAll(BuildContext context, WidgetRef ref) {
    showDialog(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text("Clear All Tasks"),
        content: const Text("This will permanently delete all tasks. This action cannot be undone."),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text("Cancel"),
          ),
          FilledButton(
            onPressed: () async {
              Navigator.pop(context);
              final prefs = await SharedPreferences.getInstance();
              await prefs.remove("tasks");
              if (context.mounted) {
                ScaffoldMessenger.of(context).showSnackBar(
                  const SnackBar(content: Text("All tasks cleared")),
                );
              }
            },
            style: FilledButton.styleFrom(backgroundColor: Colors.red),
            child: const Text("Clear All"),
          ),
        ],
      ),
    );
  }
}