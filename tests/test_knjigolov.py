import time

import pytest
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE_URL = "http://localhost:5173"
POSTOJECI_MEJL = "pera@vtsns.edu.rs"
POSTOJECA_LOZINKA = "Test1234"


@pytest.fixture
def driver():
    driver = webdriver.Chrome()
    driver.set_window_size(1280, 900)
    yield driver
    driver.quit()


def cekaj(driver, by, selector):
    return WebDriverWait(driver, 10).until(EC.visibility_of_element_located((by, selector)))


def popuni_registraciju(driver, ime, prezime, mejl, lozinka):
    driver.get(BASE_URL + "/register")
    cekaj(driver, By.CSS_SELECTOR, "form.auth-card")
    polja = driver.find_elements(By.CSS_SELECTOR, "form.auth-card input")
    polja[0].send_keys(ime)
    polja[1].send_keys(prezime)
    polja[2].send_keys(mejl)
    polja[3].send_keys(lozinka)
    driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()


def popuni_prijavu(driver, mejl, lozinka):
    driver.get(BASE_URL + "/login")
    cekaj(driver, By.CSS_SELECTOR, "form.auth-card")
    driver.find_element(By.CSS_SELECTOR, "input[type='email']").send_keys(mejl)
    driver.find_element(By.CSS_SELECTOR, "input[type='password']").send_keys(lozinka)
    driver.find_element(By.CSS_SELECTOR, "button[type='submit']").click()


def test_registracija_nefakultetski_mejl(driver):
    popuni_registraciju(driver, "Pera", "Peric", "pera@gmail.com", "Test1234")
    greska = cekaj(driver, By.CSS_SELECTOR, ".auth-error")
    assert "Koristi fakultetski mejl" in greska.text
    assert driver.current_url.endswith("/register")


def test_registracija_kratka_lozinka(driver):
    popuni_registraciju(driver, "Pera", "Peric", "pera2@vtsns.edu.rs", "123")
    greska = cekaj(driver, By.CSS_SELECTOR, ".auth-error")
    assert "Lozinka mora imati najmanje 8 karaktera" in greska.text
    assert driver.current_url.endswith("/register")


def test_uspesna_registracija(driver):
    novi_mejl = f"test{int(time.time())}@vtsns.edu.rs"
    popuni_registraciju(driver, "Test", "Tester", novi_mejl, "Test1234")
    profil = cekaj(driver, By.XPATH, "//button[contains(., 'Profil')]")
    assert profil.is_displayed()
    assert driver.current_url == BASE_URL + "/"


def test_prijava_pogresna_lozinka(driver):
    popuni_prijavu(driver, POSTOJECI_MEJL, "Pogresna1")
    greska = cekaj(driver, By.CSS_SELECTOR, ".auth-error")
    assert "Pogrešan mejl ili lozinka" in greska.text
    assert driver.current_url.endswith("/login")


def test_uspesna_prijava(driver):
    popuni_prijavu(driver, POSTOJECI_MEJL, POSTOJECA_LOZINKA)
    profil = cekaj(driver, By.XPATH, "//button[contains(., 'Profil')]")
    assert profil.is_displayed()
    assert driver.current_url == BASE_URL + "/"