import React from 'react';
import './navbar.css';
import 'mdui/components/button-icon.js';
import 'mdui/mdui.css';
import 'mdui';
import themeUrl from '../source/icons/theme.svg';
import languageUrl from '../source/icons/language.svg';
import profileUrl from '../source/icons/profile.svg';

const Navbar = () => {
    return (
        <nav className="navbar">
            <div id="nav-logo">LifeGraph</div>
        <div className="nav-right">
          <div className="path-viewer">
          </div>
          <div id="nav-menu">
            <mdui-button-icon className="nav-icon">
              <mdui-icon src={themeUrl}></mdui-icon>
            </mdui-button-icon>
            <mdui-button-icon className="nav-icon">
              <mdui-icon src={languageUrl}></mdui-icon>
            </mdui-button-icon>
            <mdui-button-icon className="nav-icon">
              <mdui-icon src={profileUrl}></mdui-icon>
            </mdui-button-icon>

          </div>
        </div>
        </nav>
    );
};

export default Navbar;
