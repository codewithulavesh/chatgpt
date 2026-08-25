import 'package:flutter/material.dart';

void main() {
  runApp(const MyApp());
    runApp(const FitTrackApp());
  }

  class FitTrackApp extends StatelessWidget {
    const FitTrackApp({super.key});

    @override
    Widget build(BuildContext context) {
      return MaterialApp(
        title: 'FitTrack',
        debugShowCheckedModeBanner: false,
        theme: ThemeData(
          colorScheme: ColorScheme.fromSeed(
            seedColor: const Color(0xFF0D6B5B),
            brightness: Brightness.light,
          ),
          scaffoldBackgroundColor: const Color(0xFFF5F7F5),
          useMaterial3: true,
        ),
        home: const FitnessHomePage(),
      );
    }
  }

  class FitnessHomePage extends StatefulWidget {
    const FitnessHomePage({super.key});

    @override
    State<FitnessHomePage> createState() => _FitnessHomePageState();
  }

  class _FitnessHomePageState extends State<FitnessHomePage> {
    int _selectedTab = 0;
    bool _workoutComplete = false;

    @override
    Widget build(BuildContext context) {
      return Scaffold(
        body: SafeArea(
          child: IndexedStack(
            index: _selectedTab,
            children: [
              _buildDashboard(context),
              const _SimpleTab(
                icon: Icons.bar_chart_rounded,
                title: 'Your progress',
                message: 'Your weekly trends will appear here.',
              ),
              const _SimpleTab(
                icon: Icons.person_outline_rounded,
                title: 'Profile',
                message: 'Keep your goals and preferences close.',
              ),
            ],
          ),
        ),
        bottomNavigationBar: NavigationBar(
          selectedIndex: _selectedTab,
          onDestinationSelected: (index) => setState(() => _selectedTab = index),
          destinations: const [
            NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home_rounded), label: 'Today'),
            NavigationDestination(icon: Icon(Icons.insights_outlined), selectedIcon: Icon(Icons.insights_rounded), label: 'Progress'),
            NavigationDestination(icon: Icon(Icons.person_outline), selectedIcon: Icon(Icons.person), label: 'Profile'),
          ],
        ),
      );
    }

    Widget _buildDashboard(BuildContext context) {
      return CustomScrollView(
        slivers: [
          SliverPadding(
            padding: const EdgeInsets.fromLTRB(22, 18, 22, 30),
            sliver: SliverList(
              delegate: SliverChildListDelegate([
                Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    const Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Tuesday, 25 Aug', style: TextStyle(color: Color(0xFF6D7771), fontWeight: FontWeight.w600)),
                        SizedBox(height: 5),
                        Text('Good morning, Alex', style: TextStyle(fontSize: 26, fontWeight: FontWeight.w800, color: Color(0xFF18332A))),
                      ],
                    ),
                    CircleAvatar(
                      radius: 23,
                      backgroundColor: const Color(0xFFDCECE3),
                      child: const Text('A', style: TextStyle(color: Color(0xFF0D6B5B), fontWeight: FontWeight.w800, fontSize: 18)),
                    ),
                  ],
                ),
                const SizedBox(height: 24),
                Container(
                  padding: const EdgeInsets.all(20),
                  decoration: BoxDecoration(
                    color: const Color(0xFF0D6B5B),
                    borderRadius: BorderRadius.circular(24),
                  ),
                  child: Row(
                    children: [
                      const Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text('Daily movement', style: TextStyle(color: Color(0xFFB8E1D0), fontWeight: FontWeight.w700)),
                            SizedBox(height: 8),
                            Text('You are building momentum.', style: TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.w800)),
                            SizedBox(height: 16),
                            Text('6,420 / 8,000 steps', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w600)),
                          ],
                        ),
                      ),
                      SizedBox(
                        width: 88,
                        height: 88,
                        child: Stack(
                          alignment: Alignment.center,
                          children: [
                            CircularProgressIndicator(value: 0.8, strokeWidth: 9, backgroundColor: Colors.white24, valueColor: const AlwaysStoppedAnimation(Color(0xFFF4B860))),
                            const Text('80%', style: TextStyle(color: Colors.white, fontWeight: FontWeight.w800, fontSize: 18)),
                          ],
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 28),
                const _SectionTitle(title: 'Today at a glance', action: 'View details'),
                const SizedBox(height: 12),
                const Row(
                  children: [
                    Expanded(child: _MetricCard(icon: Icons.local_fire_department_rounded, value: '486', label: 'kcal burned', color: Color(0xFFFCE3D5))),
                    SizedBox(width: 12),
                    Expanded(child: _MetricCard(icon: Icons.water_drop_rounded, value: '5 / 8', label: 'glasses', color: Color(0xFFDCECF5))),
                  ],
                ),
                const SizedBox(height: 28),
                const _SectionTitle(title: 'Your next workout', action: 'See all'),
                const SizedBox(height: 12),
                _WorkoutCard(
                  completed: _workoutComplete,
                  onComplete: () => setState(() => _workoutComplete = !_workoutComplete),
                ),
                const SizedBox(height: 28),
                const _SectionTitle(title: 'Weekly activity', action: 'This week'),
                const SizedBox(height: 12),
                const _ActivityCard(),
              ]),
            ),
          ),
        ],
      );
    }

  class _SectionTitle extends StatelessWidget {
    const _SectionTitle({required this.title, required this.action});
    final String title;
    final String action;

    @override
    Widget build(BuildContext context) => Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(title, style: const TextStyle(fontSize: 18, fontWeight: FontWeight.w800, color: Color(0xFF18332A))),
            Text(action, style: const TextStyle(color: Color(0xFF0D6B5B), fontWeight: FontWeight.w700)),
          ],
        );
  }

  class _MetricCard extends StatelessWidget {
    const _MetricCard({required this.icon, required this.value, required this.label, required this.color});
    final IconData icon;
    final String value;
    final String label;
    final Color color;

    @override
    Widget build(BuildContext context) => Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(18)),
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            Icon(icon, color: const Color(0xFF0D6B5B), size: 25),
            const SizedBox(height: 16),
            Text(value, style: const TextStyle(fontSize: 22, fontWeight: FontWeight.w800, color: Color(0xFF18332A))),
            const SizedBox(height: 3),
            Text(label, style: const TextStyle(color: Color(0xFF58665F), fontWeight: FontWeight.w600)),
          ]),
        );
  }

  class _WorkoutCard extends StatelessWidget {
    const _WorkoutCard({required this.completed, required this.onComplete});
    final bool completed;
    final VoidCallback onComplete;

    @override
    Widget build(BuildContext context) => Container(
          padding: const EdgeInsets.all(17),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: const Color(0xFFE2E9E3))),
          child: Row(children: [
            Container(width: 58, height: 58, decoration: BoxDecoration(color: const Color(0xFFFCEFD5), borderRadius: BorderRadius.circular(16)), child: const Icon(Icons.directions_run_rounded, color: Color(0xFFB87316), size: 30)),
            const SizedBox(width: 14),
            const Expanded(child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
              Text('Lower body strength', style: TextStyle(fontWeight: FontWeight.w800, fontSize: 16, color: Color(0xFF18332A))),
              SizedBox(height: 6),
              Text('35 min  •  Intermediate', style: TextStyle(color: Color(0xFF6D7771), fontWeight: FontWeight.w600)),
            ])),
            IconButton(onPressed: onComplete, tooltip: completed ? 'Mark incomplete' : 'Mark complete', icon: Icon(completed ? Icons.check_circle_rounded : Icons.play_circle_fill_rounded, color: completed ? const Color(0xFF0D6B5B) : const Color(0xFFF28C5B), size: 34)),
          ]),
        );
  }

  class _ActivityCard extends StatelessWidget {
    const _ActivityCard();

    @override
    Widget build(BuildContext context) => Container(
          padding: const EdgeInsets.fromLTRB(16, 18, 16, 14),
          decoration: BoxDecoration(color: Colors.white, borderRadius: BorderRadius.circular(20), border: Border.all(color: const Color(0xFFE2E9E3))),
          child: Row(mainAxisAlignment: MainAxisAlignment.spaceAround, children: const [
            _DayBar(day: 'M', value: 0.7, active: true), _DayBar(day: 'T', value: 0.9, active: true), _DayBar(day: 'W', value: 0.45, active: true), _DayBar(day: 'T', value: 0.2), _DayBar(day: 'F', value: 0.05), _DayBar(day: 'S', value: 0.0), _DayBar(day: 'S', value: 0.0),
          ]),
        );
  }

  class _DayBar extends StatelessWidget {
    const _DayBar({required this.day, required this.value, this.active = false});
    final String day;
    final double value;
    final bool active;

    @override
    Widget build(BuildContext context) => Column(children: [
          SizedBox(height: 86, width: 14, child: Align(alignment: Alignment.bottomCenter, child: Container(height: 76 * value, decoration: BoxDecoration(color: active ? const Color(0xFF0D6B5B) : const Color(0xFFD8E3DC), borderRadius: BorderRadius.circular(8))))),
          const SizedBox(height: 8),
          Text(day, style: const TextStyle(color: Color(0xFF6D7771), fontWeight: FontWeight.w700)),
        ]);
  }

  class _SimpleTab extends StatelessWidget {
    const _SimpleTab({required this.icon, required this.title, required this.message});
    final IconData icon;
    final String title;
    final String message;

    @override
    Widget build(BuildContext context) => Center(child: Padding(padding: const EdgeInsets.all(32), child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [Icon(icon, size: 54, color: const Color(0xFF0D6B5B)), const SizedBox(height: 16), Text(title, style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w800)), const SizedBox(height: 8), Text(message, textAlign: TextAlign.center, style: const TextStyle(color: Color(0xFF6D7771), fontSize: 16))])));
  }

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  // This widget is the root of your application.
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Flutter Demo',
      theme: ThemeData(
        // This is the theme of your application.
        //
        // TRY THIS: Try running your application with "flutter run". You'll see
        // the application has a purple toolbar. Then, without quitting the app,
        // try changing the seedColor in the colorScheme below to Colors.green
        // and then invoke "hot reload" (save your changes or press the "hot
        // reload" button in a Flutter-supported IDE, or press "r" if you used
        // the command line to start the app).
        //
        // Notice that the counter didn't reset back to zero; the application
        // state is not lost during the reload. To reset the state, use hot
        // restart instead.
        //
        // This works for code too, not just values: Most code changes can be
        // tested with just a hot reload.
        colorScheme: .fromSeed(seedColor: Colors.deepPurple),
      ),
      home: const MyHomePage(title: 'Flutter Demo Home Page'),
    );
  }
}

class MyHomePage extends StatefulWidget {
  const MyHomePage({super.key, required this.title});

  // This widget is the home page of your application. It is stateful, meaning
  // that it has a State object (defined below) that contains fields that affect
  // how it looks.

  // This class is the configuration for the state. It holds the values (in this
  // case the title) provided by the parent (in this case the App widget) and
  // used by the build method of the State. Fields in a Widget subclass are
  // always marked "final".

  final String title;

  @override
  State<MyHomePage> createState() => _MyHomePageState();
}

class _MyHomePageState extends State<MyHomePage> {
  int _counter = 0;

  void _incrementCounter() {
    setState(() {
      // This call to setState tells the Flutter framework that something has
      // changed in this State, which causes it to rerun the build method below
      // so that the display can reflect the updated values. If we changed
      // _counter without calling setState(), then the build method would not be
      // called again, and so nothing would appear to happen.
      _counter++;
    });
  }

  @override
  Widget build(BuildContext context) {
    // This method is rerun every time setState is called, for instance as done
    // by the _incrementCounter method above.
    //
    // The Flutter framework has been optimized to make rerunning build methods
    // fast, so that you can just rebuild anything that needs updating rather
    // than having to individually change instances of widgets.
    return Scaffold(
      appBar: AppBar(
        // TRY THIS: Try changing the color here to a specific color (to
        // Colors.amber, perhaps?) and trigger a hot reload to see the AppBar
        // change color while the other colors stay the same.
        backgroundColor: Theme.of(context).colorScheme.inversePrimary,
        // Here we take the value from the MyHomePage object that was created by
        // the App.build method, and use it to set our appbar title.
        title: Text(widget.title),
      ),
      body: Center(
        // Center is a layout widget. It takes a single child and positions it
        // in the middle of the parent.
        child: Column(
          // Column is also a layout widget. It takes a list of children and
          // arranges them vertically. By default, it sizes itself to fit its
          // children horizontally, and tries to be as tall as its parent.
          //
          // Column has various properties to control how it sizes itself and
          // how it positions its children. Here we use mainAxisAlignment to
          // center the children vertically; the main axis here is the vertical
          // axis because Columns are vertical (the cross axis would be
          // horizontal).
          //
          // TRY THIS: Invoke "debug painting" (choose the "Toggle Debug Paint"
          // action in the IDE, or press "p" in the console), to see the
          // wireframe for each widget.
          mainAxisAlignment: .center,
          children: [
            const Text('You have pushed the button this many times:'),
            Text(
              '$_counter',
              style: Theme.of(context).textTheme.headlineMedium,
            ),
          ],
        ),
      ),
      floatingActionButton: FloatingActionButton(
        onPressed: _incrementCounter,
        tooltip: 'Increment',
        child: const Icon(Icons.add),
      ),
    );
  }
}
