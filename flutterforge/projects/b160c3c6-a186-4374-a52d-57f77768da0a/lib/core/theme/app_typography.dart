import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

class AppTypography {
  static TextTheme light = TextTheme(
    bodyText1: GoogleFonts.roboto(color: Colors.black),
    bodyText2: GoogleFonts.roboto(color: Colors.black54),
  );

  static TextTheme dark = TextTheme(
    bodyText1: GoogleFonts.roboto(color: Colors.white),
    bodyText2: GoogleFonts.roboto(color: Colors.white70),
  );
}