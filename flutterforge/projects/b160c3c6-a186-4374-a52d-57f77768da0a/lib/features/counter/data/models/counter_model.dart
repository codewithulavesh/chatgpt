import '../entities/counter.dart';

class CounterModel extends Counter {
  const CounterModel(int value) : super(value);

  factory CounterModel.fromJson(Map<String, dynamic> json) {
    return CounterModel(json['value'] as int);
  }

  Map<String, dynamic> toJson() {
    return {'value': value};
  }
}