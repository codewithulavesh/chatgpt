import 'package:flutter/material.dart';
import 'package:charts_flutter/flutter.dart' as charts;

class ProgressChart extends StatelessWidget {
  final List<charts.Series> seriesList;
  final bool animate;

  const ProgressChart(this.seriesList, {Key? key, this.animate = false}) : super(key: key);

  @override
  Widget build(BuildContext context) {
    return charts.BarChart(
      seriesList,
      animate: animate,
    );
  }
}