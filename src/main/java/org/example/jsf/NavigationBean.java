package org.example.jsf;

import java.io.Serializable;


public class NavigationBean implements Serializable {

    public String goToMain() {
        return "to-main";
    }

    public String goToStart() {
        return "to-start";
    }
}
